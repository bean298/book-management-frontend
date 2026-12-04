import type { AppBasePagingRes } from "./api";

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
  author_name?: string;
  category_name?: string;
}

export type BooksResponse = AppBasePagingRes<Book>;
export type BookDetailResponse = Book;
