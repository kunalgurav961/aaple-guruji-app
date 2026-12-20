import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { logoutApi, restoreSessionApi, saveProfileApi } from "../api/authApi.js";
import { queryClient } from "../../../config/queryClient.js";
import { getErrorMessage } from "../../../shared/utils/errors.js";
import { enterAccountSpace, isGuest, leaveAccountSpace, readJson, writeJson } from "../../../shared/data/localStore.js";
import { startSync, stopSync, syncNow } from "../../sync/syncService.js";

// State layer: thunks call the API layer; the slice stores the result.
// The public profile (no tokens) is kept on the device, so a person who has logged in
// once can open the app without internet. The server still checks every request.

const USER_KEY = "ag:user";

/** Only a guruji and the admin keep a register, so only they sync records. */
export const keepsRecords = (user) => user?.role === "guruji" || user?.role === "admin";

/** Google sends people back to /login?done=1 with a new session. */
const cameFromGoogle = () => new URLSearchParams(window.location.search).get("done") === "1";

function enter(user) {
  writeJson(USER_KEY, user);
  enterAccountSpace(user.id);
  if (keepsRecords(user)) startSync(user.id);
  return user;
}

export const hydrateUser = createAsyncThunk("auth/hydrate", async (_, { rejectWithValue }) => {
  if (isGuest() && !cameFromGoogle()) return rejectWithValue({ ended: true }); // never logged in on this device
  try {
    return enter(await restoreSessionApi());
  } catch (error) {
    // Only a definite "no" ends the session; being offline does not.
    const ended = error.response?.status === 401;
    if (ended) writeJson(USER_KEY, null);
    return rejectWithValue({ ended });
  }
});

export const saveProfile = createAsyncThunk("auth/profile", async (profile, { rejectWithValue }) => {
  try {
    return enter(await saveProfileApi(profile));
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const logoutUser = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await syncNow(); // keep the server copy complete before this device forgets the records
    await logoutApi();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
  stopSync();
  writeJson(USER_KEY, null);
  leaveAccountSpace();
  queryClient.clear();
});

const savedUser = isGuest() || cameFromGoogle() ? null : readJson(USER_KEY, null);
const initialState = { user: savedUser, isReady: Boolean(savedUser), isLoading: false };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionExpired: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isReady = true;
      })
      .addCase(hydrateUser.rejected, (state, action) => {
        if (action.payload?.ended) state.user = null;
        state.isReady = true;
      });
    for (const thunk of [saveProfile, logoutUser]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.isLoading = true;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.user = action.payload ?? null;
          state.isLoading = false;
        })
        .addCase(thunk.rejected, (state) => {
          state.isLoading = false;
        });
    }
  },
});

export const { sessionExpired } = authSlice.actions;
export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const forgetSavedUser = () => writeJson(USER_KEY, null);
export default authSlice.reducer;
