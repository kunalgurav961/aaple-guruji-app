import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/state/authSlice.js";

// Redux holds global client state (who is logged in).
// Server data (lists, details) lives in React Query, not here.
export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  devTools: import.meta.env.DEV, // don't expose state via Redux DevTools in production
});
