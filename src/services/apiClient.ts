import type { AppBaseResponse, AppErrorBody } from "../types/api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("Missing VITE_API_BASE_URL in environment variables.");
}

export class ApiError extends Error {
  readonly status: number;
  readonly errorCode?: string | null;

  constructor(message: string, status: number, errorCode?: string | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include", //Allow browser send request with cookies
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  if (!response.ok) {
    const error = (await response
      .json()
      .catch(() => null)) as AppErrorBody | null;

    throw new ApiError(
      error?.detail || `Request failed with status ${response.status}.`,
      response.status,
      error?.error_code,
    );
  }

  const result: AppBaseResponse<T> = await response.json();

  if (!result.success) {
    throw new Error(result.message || "Request failed.");
  }

  return result.data;
}
