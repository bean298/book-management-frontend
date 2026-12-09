import { Box, Button, Paper, Typography } from "@mui/material";
import type { Book } from "../../../types/book";
import BookCard from "../BookCard";
import PaginationComponent from "../../common/Pagination";

interface BookGridProps {
  books: Book[];
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
  onClearFilters: () => void;
}

export default function BookGrid({
  books,
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onClearFilters,
}: BookGridProps) {
  // If non of book fit the filter
  if (books.length === 0) {
    return (
      <Paper
        variant="outlined"
        sx={{ py: 8, textAlign: "center", borderRadius: 3 }}
      >
        <Typography>No books found</Typography>

        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Try changing or clearing your filters.
        </Typography>

        {/* BTN Refresh filter */}
        <Button sx={{ mt: 2 }} onClick={onClearFilters}>
          Clear filters
        </Button>
      </Paper>
    );
  }

  return (
    <>
      {/* Main content: Call to the BookCard */}
      <Box
        sx={{
          display: "grid",
          // Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2,
        }}
      >
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </Box>

      {/* Call pagination component */}
      <PaginationComponent
        count={count}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    </>
  );
}
