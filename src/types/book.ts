import type { AppBasePagingRes, AppBaseResponse } from "./api";

export interface Book {
  id: string;
  title: string;
  slug: string;
  author_id: string;
  category_id: string;
  published_year: number;
  cover_image: string;
  price: number;
  quantity: number;
  description: string;
}

export type BooksResponse = AppBaseResponse<AppBasePagingRes<Book>>;
