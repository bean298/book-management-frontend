import { createAsyncThunk } from "@reduxjs/toolkit";
import { fetchMe, login, logout } from "../../services/authService";
import type { LoginPayload, LoginResponse } from "../../types/auth";
import type { User } from "../../types/user";

// Call api login from authService
// Call API login from authService
export const loginThunk = createAsyncThunk<
  LoginResponse, // Success return data
  LoginPayload, // Payload
  { rejectValue: string } // Rejected payload type
>("auth/login", async (payload, { rejectWithValue }) => {
  try {
    const data = await login(payload);
    return data;
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : "Login failed.",
    );
  }
});

// Call api me from authService
export const meThunk = createAsyncThunk<User, void, { rejectValue: string }>(
  "auth/me",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchMe();
    } catch {
      return rejectWithValue("Haven't login");
    }
  },
);

// Call api logout from authService
export const logoutThunk = createAsyncThunk<void, void>(
  "auth/logout",
  async () => {
    try {
      await logout();
    } catch {}
  },
);
