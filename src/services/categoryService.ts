import type { Category, CategoriesResponse } from "../types/category";
import { apiRequest } from "./apiClient";

interface GetCategoriesParams {
  page?: number;
  pageSize?: number;
  all?: boolean;
  signal?: AbortSignal; // Allows cancelling the request
}

// Get categories or all categories
export async function getCategories({
  page = 1,
  pageSize = 10,
  all = false,
  signal,
}: GetCategoriesParams = {}): Promise<Category[]> {
  // Case get n categories
  if (!all) {
    const data = await fetchCategoriesPage({ page, pageSize, signal });
    return data.items;
  }

  // Case get all categories
  const Categories: Category[] = [];
  let currentPage = 1;
  let total = Infinity;

  while (Categories.length < total) {
    const data = await fetchCategoriesPage({
      page: currentPage,
      pageSize,
      signal,
    });

    Categories.push(...data.items);
    total = data.total ?? Categories.length;

    // is_full = true => break
    if (data.is_full === true || data.items.length === 0) break;

    currentPage += 1;
  }

  return Categories;
}

// Get categories
export async function fetchCategoriesPage({
  page = 1,
  pageSize = 10,
  signal,
}: GetCategoriesParams = {}): Promise<CategoriesResponse> {
  // URL Params
  const query = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });

  return apiRequest<CategoriesResponse>(`/api/v1/category?${query}`, {
    signal,
  });
}
