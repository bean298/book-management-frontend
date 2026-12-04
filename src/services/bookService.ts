import type { Book, BookDetailResponse, BooksResponse } from "../types/book";
import { apiRequest } from "./apiClient";

interface GetBooksParams {
  page?: number;
  pageSize?: number;
  signal?: AbortSignal; // Allows cancelling the request
}

interface GetBooksSlug {
  slug?: string;
  signal?: AbortSignal; // Allows cancelling the request
}

// Get books
export async function getBooks({
  page = 1,
  pageSize = 10,
  signal,
}: GetBooksParams = {}): Promise<Book[]> {
  // URL Params
  const query = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });

  const data = await apiRequest<BooksResponse>(`/api/v1/book?${query}`, {
    signal,
  });

  return data.items;
}

// Get book detail
export async function getDetailBookBySlug({
  slug,
  signal,
}: GetBooksSlug = {}): Promise<Book> {
  const data = await apiRequest<BookDetailResponse>(
    `/api/v1/book/slug/${slug}`,
    {
      signal,
    },
  );

  return data;
}
