import type { AppBasePagingRes } from "./api";

export interface Category {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export type CategoriesResponse = AppBasePagingRes<Category>;
