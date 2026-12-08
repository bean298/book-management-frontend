import { Alert, Box, Button, Container, Typography } from "@mui/material";
import BookCard from "../book/BookCard";
import type { Book } from "../../types/book";
import { useNavigate } from "react-router";
import Loading from "../common/Loading";

interface BookSectionProps {
  books: Book[];
  loading?: boolean;
  error?: string;
}

export default function BookSection({
  books, //Books data
  loading = false,
  error = "",
}: BookSectionProps) {
  const navigate = useNavigate();

  return (
    <Box component="section" aria-labelledby="featured-books-heading">
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box
          sx={{
            mb: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography
            id="featured-books-heading"
            component="h2"
            variant="h5"
            sx={{ fontWeight: 700, color: "#273244" }}
          >
            Featured Books
          </Typography>

          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate("books-list")}
          >
            View All
          </Button>
        </Box>

        {/* Main content */}
        {error ? (
          // Error
          <Alert severity="error">{error}</Alert>
        ) : loading ? (
          // Loading
          <Loading />
        ) : books.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 4 }}>
            No books available yet.
          </Typography>
        ) : (
          // Books
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr", //Mobile: 1 colukm
                sm: "repeat(2, minmax(0, 1fr))", //Tablet: 2 column
                md: "repeat(5, minmax(0, 1fr))", //Desktop: 5 column
              },
              gap: 2,
            }}
          >
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
}
