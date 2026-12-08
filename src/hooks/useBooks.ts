import { useEffect, useState } from "react";
import type { Book } from "../types/book";
import { getBooks, getDetailBookBySlug } from "../services/bookService";

export function useBooks({
  page,
  pageSize,
  all,
}: {
  page?: number;
  pageSize?: number;
  all?: boolean;
  signal?: AbortSignal;
}) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    // Get books data
    getBooks({
      page: page,
      pageSize: pageSize,
      all: all,
      signal: controller.signal,
    })
      .then(setBooks)
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Can't load books.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    // Cancel request
    return () => controller.abort();
  }, [page, pageSize, all]);

  // Return states
  return { books, loading, error };
}

export function useDetailBook(slug?: string) {
  const [book, setBook] = useState<Book>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setBook(undefined);
    setError("");

    if (!slug) {
      setError("Book slug is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();

    // Get books data
    getDetailBookBySlug({ slug: slug, signal: controller.signal })
      .then(setBook)
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Can't load detail book.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    // Cancel request
    return () => controller.abort();
  }, [slug]);

  // Return states
  return { book, loading, error };
}
