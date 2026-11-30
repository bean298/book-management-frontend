import type { AppBaseResponse } from "./api";
import type { User } from "./user";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginResponse {
  access_token: string | null;
  refresh_token: string | null;
  token_type: string;
  user: User;
}

export type RegisterReponse = AppBaseResponse<RegisterPayload>;
