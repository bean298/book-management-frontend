import type { AppBaseResponse } from "../types/api";

// Never refresh these
const NO_REFRESH_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/refresh-token",
  "/api/v1/auth/logout",
];

// Endpoints that should still attempt refresh, but never trigger the
// "Session expired" handler when refresh fails (silent auth check).
const SILENT_401_PATHS = ["/api/v1/auth/me"];

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("Missing VITE_API_BASE_URL in environment variables.");
}

// Backend validation error body: { detail, error_code: "VALIDATION_ERROR", fields }
interface ApiErrorBody {
  message?: string | null;
  detail?: string | null;
  error_code?: string | number | null;
  fields?: Record<string, string> | null;
}

// Get the real error message whatever the shape of the error body
function getErrorMessage(body: ApiErrorBody): string {
  if (body.message) return body.message;
  if (body.detail) return body.detail;

  const firstField = body.fields && Object.values(body.fields)[0];
  if (firstField) return firstField;

  return "Request failed.";
}

// Common function to request API
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const send = () =>
    fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: "include", //Allow browser send request with cookies
      headers: { "Content-Type": "application/json", ...options.headers },
    });

  let response = await send();

  if (
    // If path exist in NO_REFRESH_PATHS: do not refresh
    response.status === 401 &&
    !NO_REFRESH_PATHS.some((p) => path.startsWith(p))
  ) {
    const refreshed = await refreshSession();
    if (refreshed) {
      // retry exactly once with the new cookie
      response = await send();
    } else if (!SILENT_401_PATHS.some((p) => path.startsWith(p))) {
      // refresh failed -> session is really dead
      onSessionExpired?.();
    }
  }

  const result: AppBaseResponse<T> & ApiErrorBody = await response.json();

  if (!response.ok || !result.success) {
    const errorCode =
      typeof result.error_code === "string" ||
      typeof result.error_code === "number"
        ? result.error_code
        : null;

    throw new ApiError(
      getErrorMessage(result),
      response.status,
      errorCode,
      result.fields ?? undefined,
    );
  }

  return result.data;
}

// Class for handle error
export class ApiError extends Error {
  readonly status: number;
  readonly errorCode?: string | number | null;
  readonly fields?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    errorCode?: string | number | null,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
    this.fields = fields;
  }
}

// Function to refresh new token
let refreshPromise: Promise<boolean> | null = null;
async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/api/v1/auth/refresh-token`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Register callback
type SessionExpiredHandler = () => void;
let onSessionExpired: SessionExpiredHandler | null = null;
export function setSessionExpiredHandler(fn: SessionExpiredHandler) {
  onSessionExpired = fn;
}
