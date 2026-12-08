import type { Book, BookDetailResponse, BooksResponse } from "../types/book";
import { apiRequest } from "./apiClient";

interface GetBooksParams {
  page?: number;
  pageSize?: number;
  all?: boolean;
  signal?: AbortSignal; // Allows cancelling the request
}

interface GetBooksSlug {
  slug?: string;
  signal?: AbortSignal; // Allows cancelling the request
}

// Get book or all books
export async function getBooks({
  page = 1,
  pageSize = 10,
  all = false,
  signal,
}: GetBooksParams = {}): Promise<Book[]> {
  // Case get n books
  if (!all) {
    const data = await fetchBooksPage({ page, pageSize, signal });
    return data.items;
  }

  // Case get all books
  const allBooks: Book[] = [];
  let currentPage = 1;
  let total = Infinity;

  while (allBooks.length < total) {
    const data = await fetchBooksPage({
      page: currentPage,
      pageSize,
      signal,
    });

    allBooks.push(...data.items);
    total = data.total ?? allBooks.length;

    // is_full = true => server đã trả hết
    if (data.is_full === true || data.items.length === 0) break;

    currentPage += 1;
  }

  return allBooks;
}

// Get books
async function fetchBooksPage({
  page,
  pageSize,
  signal,
}: Required<Pick<GetBooksParams, "page" | "pageSize">> & {
  signal?: AbortSignal;
}): Promise<BooksResponse> {
  // URL Params
  const query = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });

  return apiRequest<BooksResponse>(`/api/v1/book?${query}`, { signal });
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
