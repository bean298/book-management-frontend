import { apiRequest } from "./apiClient";
import type {
  RegisterPayload,
  RegisterResponse,
  LoginPayload,
  LoginResponse,
  ForgotPasswordPayload,
  ResetPasswordPayload,
} from "../types/auth";
import type { User } from "../types/user";

// Register account
export async function register(
  payload: RegisterPayload,
): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Login
export async function login(payload: LoginPayload): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Get user info
export async function fetchMe(): Promise<User> {
  return apiRequest<User>("/api/v1/auth/me");
}

// Logout
export async function logout(): Promise<void> {
  await apiRequest<null>("/api/v1/auth/logout", { method: "POST" });
}

// Request reset pass
export async function requestPasswordReset(
  payload: ForgotPasswordPayload,
): Promise<void> {
  await apiRequest<null>("/api/v1/auth/request-password-reset", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Reset password
export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<void> {
  await apiRequest<null>("/api/v1/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
