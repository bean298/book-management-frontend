import { Alert, Box, Container, Typography } from "@mui/material";
import BookGrid from "../../components/book/list/BookGrid";
import { useBooks } from "../../hooks/useBooks";
import { useMemo, useState } from "react";
import BookFilter, {
  PRICE_RANGES,
} from "../../components/book/list/BookFilter";
import Loading from "../../components/common/Loading";
import { usePagination } from "../../hooks/usePagination";

export default function BookListPage() {
  // Custom hooks, get all books: true
  const { books, loading, error } = useBooks({ all: true });

  // Custom hooks, pagination
  const {
    page,
    rowsPerPage,
    startIndex,
    setPage,
    handleRowsPerPageChange,
    resetPage,
  } = usePagination();

  // Filter
  const [priceRangeId, setPriceRangeId] = useState("");

  // SelectedRange
  const selectedRange = PRICE_RANGES.find((range) => range.id === priceRangeId);

  // Filter: min <= price < max
  // useMemo: avoid rerun func when reload page in case dependencies not changes
  const filteredBooks = useMemo(() => {
    if (!selectedRange) return books;

    const result = books.filter((book) => {
      return book.price >= selectedRange.min && book.price < selectedRange.max;
    });

    return result;
  }, [books, selectedRange]);

  // Show books after filter
  const displayedBooks = useMemo(
    () => filteredBooks.slice(startIndex, startIndex + rowsPerPage),
    [filteredBooks, startIndex, rowsPerPage],
  );

  // Handle price change
  const handlePriceChange = (rangeId: string) => {
    setPriceRangeId(rangeId);
    resetPage();
  };

  // Clear filter
  const handleClearFilters = () => {
    setPriceRangeId("");
    resetPage();
  };

  return (
    // Container
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
      {/* Title */}
      <Typography
        component="h1"
        sx={{
          color: "#243a54",
          fontSize: { xs: "2.4rem", md: "3.2rem" },
          fontWeight: 700,
        }}
      >
        List books
      </Typography>

      <Typography sx={{ mt: 1, color: "text.secondary" }}>
        Find your next favorite story.
      </Typography>

      <Box
        sx={{
          mt: 4,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "260px minmax(0, 1fr)" },
          gap: 4,
          alignItems: "start",
        }}
      >
        {/* Filter */}
        <BookFilter
          value={priceRangeId}
          onChange={handlePriceChange}
          onClear={handleClearFilters}
        />

        <Box>
          {error ? (
            // Error
            <Alert severity="error">{error}</Alert>
          ) : loading ? (
            // Loading
            <Loading />
          ) : (
            // Book Grid: Contain list books
            <BookGrid
              books={displayedBooks}
              count={filteredBooks.length}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={setPage}
              onRowsPerPageChange={handleRowsPerPageChange}
              onClearFilters={handleClearFilters}
            />
          )}
        </Box>
      </Box>
    </Container>
  );
}
