import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { loginApi, logoutApi, registerApi, restoreSessionApi } from "../api/authApi.js";
import { getErrorMessage } from "../../../shared/utils/errors.js";
import { isGuest, leaveAccountSpace } from "../../../shared/data/localStore.js";
import { startSync, stopSync, syncNow } from "../../sync/syncService.js";

// State layer: thunks call the API layer; the slice stores the result.
// Login is optional: without it every feature still works on this device.

export const hydrateUser = createAsyncThunk("auth/hydrate", async (_, { rejectWithValue }) => {
  if (isGuest()) return rejectWithValue(null); // never logged in on this device
  try {
    const user = await restoreSessionApi();
    startSync(user.id);
    return user;
  } catch {
    return rejectWithValue(null); // not logged in or offline: a normal outcome, no toast
  }
});

export const loginUser = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const user = await loginApi(credentials);
    startSync(user.id);
    return user;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, { 401: "ईमेल किंवा पासवर्ड चुकीचा आहे" }));
  }
});

export const registerUser = createAsyncThunk("auth/register", async (payload, { rejectWithValue }) => {
  try {
    const user = await registerApi(payload);
    startSync(user.id);
    return user;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, { 409: "या ईमेलने आधीच खाते आहे. लॉगिन करा." }));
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
  leaveAccountSpace();
});

const initialState = { user: null, isLoading: false };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionExpired: (state) => {
      state.user = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateUser.fulfilled, (state, action) => {
        state.user = action.payload;
      });
    for (const thunk of [loginUser, registerUser, logoutUser]) {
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
export default authSlice.reducer;
