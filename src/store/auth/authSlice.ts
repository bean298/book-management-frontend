import { createSlice } from "@reduxjs/toolkit";
import { loginThunk, logoutThunk, meThunk } from "./authThunks";
import type { User } from "../../types/user";

export type AuthStatus =
  | "idle"
  | "checking"
  | "authenticated"
  | "unauthenticated";

export interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  initialized: boolean;
}

export const initialAuthState: AuthState = {
  user: null,
  status: "idle",
  error: null,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuthState,
  reducers: {
    sessionExpired(state) {
      state.user = null;
      state.status = "unauthenticated";
      state.error = "Session expired. Please login again.";
    },
  },
  // Handle action from thunk
  extraReducers: (builder) => {
    builder
      // login
      .addCase(loginThunk.pending, (state) => {
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = "unauthenticated";
        state.user = null;
        state.error = action.payload ?? "Login failed.";
      })

      // me
      .addCase(meThunk.pending, (state) => {
        state.status = "checking";
        state.error = null;
      })
      .addCase(meThunk.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(meThunk.rejected, (state) => {
        state.status = "unauthenticated";
        state.user = null;
        state.initialized = true;
        state.error = null;
      })

      // logout
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.status = "unauthenticated";
        state.error = null;
      })
      .addCase(logoutThunk.rejected, (state) => {
        state.user = null;
        state.status = "unauthenticated";
        state.error = null;
      });
  },
});

export default authSlice.reducer;
export const { sessionExpired } = authSlice.actions;
