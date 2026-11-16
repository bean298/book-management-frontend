import type { AppBasePagingRes, AppBaseResponse } from "./api";

export interface Category {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export type CategoriesResponse = AppBaseResponse<AppBasePagingRes<Category>>;
