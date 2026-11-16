import type { AppBaseResponse } from "./api";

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

export type RegisterReponse = AppBaseResponse<RegisterPayload>;

export interface AuthResponse extends RegisterReponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}
