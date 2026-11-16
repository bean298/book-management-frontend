import { apiRequest } from "./apiClient";
import type { RegisterPayload, RegisterReponse } from "../types/auth";

// Register account
export async function register(
  payload: RegisterPayload,
): Promise<RegisterReponse> {
  return apiRequest<RegisterReponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
