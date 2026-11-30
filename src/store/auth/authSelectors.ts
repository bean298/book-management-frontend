import type { RootState } from "../store";
import type { AuthState } from "./authSlice";

// Get the state of user
const selectAuth = (state: RootState): AuthState => state.auth;

// Get user, status, error
export const selectUser = (state: RootState) => selectAuth(state).user;
export const selectStatus = (state: RootState) => selectAuth(state).status;
export const selectError = (state: RootState) => selectAuth(state).error;

export const selectInitialized = (state: RootState) =>
  selectAuth(state).initialized;
