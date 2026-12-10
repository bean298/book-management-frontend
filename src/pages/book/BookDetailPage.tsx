import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useParams } from "react-router";
import { useBooks, useDetailBook } from "../../hooks/useBooks";
import formatMoney from "../../utils/formatMoney";
import { useEffect, useState, useRef } from "react";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { useAddToCart } from "../../hooks/useAddToCart";
import BookCard from "../../components/book/BookCard";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperClass } from "swiper";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import "swiper/css";

export default function BookDetailPage() {
  const swiperRef = useRef<SwiperClass | null>(null);

  // Params
  const { slug } = useParams();

  // State
  const [quantity, setQuantity] = useState(1);

  // Custom hooks
  const { book, loading, error } = useDetailBook(slug);
  const { books } = useBooks({ all: true });
  const { addToCart } = useAddToCart();

  // Related Books
  const relatedBooks = books.filter((item) => {
    return item?.category_id == book?.category_id && item.id !== book?.id;
  });

  useEffect(() => {
    setQuantity(1);
  }, [book?.id]);

  // Loading
  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  // Error
  if (error || !book) {
    return (
      <Container sx={{ py: 8 }}>
        <Alert severity="error">{error || "Book not found."}</Alert>
      </Container>
    );
  }

  const outOfStock = book.quantity <= 0;

  return (
    <Box sx={{ bgcolor: "#fdfdfc", py: { xs: 3, md: 5 } }}>
      <Container maxWidth="lg">
        {/* Breadcrumbs */}
        <Breadcrumbs sx={{ mb: 5 }}>
          {/* Link home */}
          <Link component={RouterLink} to="/" underline="hover">
            Home
          </Link>

          {/* Category / Book name */}
          <Typography color="text.secondary">{book?.category_name}</Typography>
          <Typography color="text.primary">{book.title}</Typography>
        </Breadcrumbs>

        {/* Book */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "0.8fr 1.2fr" }, //Responsive: xs-1column, md: 2column
            gap: { xs: 4, md: 7 },
          }}
        >
          <Box
            sx={{
              minHeight: 400,
              display: "grid",
              placeItems: "center",
              p: 6,
              bgcolor: "#f3f5f4",
              borderRadius: 4,
            }}
          >
            {/* Image */}
            <Box
              component="img"
              src={book.cover_image}
              alt={book.title}
              sx={{
                aspectRatio: "3 / 3",
                objectFit: "contain",
                borderRadius: 2,
                boxShadow: "0 22px 34px rgba(23, 47, 43, 0.2)",
              }}
            />
          </Box>

          {/* Information */}
          <Box>
            {/* Description */}
            <Typography
              variant="overline"
              sx={{ color: "#bb8236", letterSpacing: 2, fontWeight: 700 }}
            >
              {book?.category_name}
            </Typography>

            {/* Title */}
            <Typography
              component="h1"
              sx={{
                color: "#243a54",
                fontSize: { xs: "1.9rem", sm: "2.3rem", md: "2.75rem" },
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
              }}
            >
              {book.title}
            </Typography>

            {/* Price */}
            <Typography
              sx={{
                mt: 2.5,
                color: "#243a54",
                fontSize: "1.875rem",
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatMoney(book.price)}
            </Typography>

            {/* Description */}
            <Typography
              sx={{
                mt: 2,
                color: "#71839a",
                lineHeight: 1.7,
                maxWidth: "62ch",
              }}
            >
              {book.description}
            </Typography>

            {/* Quantity & Add to cart */}
            <Stack
              direction="row"
              spacing={2}
              sx={{ mt: 4, alignItems: "center" }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  border: "1px solid #e2e7eb",
                  borderRadius: 1.5,
                }}
              >
                <IconButton
                  disabled={quantity === 1}
                  onClick={() => setQuantity((value) => value - 1)}
                >
                  <RemoveIcon fontSize="small" />
                </IconButton>

                <Typography sx={{ width: 38, textAlign: "center" }}>
                  {quantity}
                </Typography>

                <IconButton
                  disabled={outOfStock || quantity >= book.quantity}
                  onClick={() => setQuantity((value) => value + 1)}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Box>

              <Button
                variant="contained"
                disabled={outOfStock}
                onClick={() => addToCart(book, quantity)}
                sx={{
                  py: 1.5,
                  px: 3.5,
                  textTransform: "none",
                  bgcolor: "#294866",
                  fontWeight: 700,
                }}
              >
                {outOfStock ? "Out of stock" : "Add to cart"}
              </Button>
            </Stack>

            <Divider sx={{ my: 4 }} />

            {/* Book detail */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)", // 2 colums
                gap: 3,
              }}
            >
              <Detail label="Category" value={book?.category_name ?? "N/A"} />
              <Detail
                label="Availability"
                value={outOfStock ? "Out of stock" : "In stock"}
              />
              <Detail label="Published" value={String(book.published_year)} />
              <Detail label="In stock" value={`${book.quantity} copies`} />
            </Box>
          </Box>
        </Box>

        {/* Related books */}
        {relatedBooks.length > 0 && (
          <Box sx={{ pt: 10 }}>
            <Box
              sx={{
                mb: 3,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography
                component="h2"
                sx={{
                  color: "#243a54",
                  fontSize: "2.5rem",
                }}
              >
                Related books
              </Typography>

              {/* Button arrow */}
              <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
                <IconButton
                  aria-label="Previous"
                  onClick={() => swiperRef.current?.slidePrev()}
                  sx={{
                    width: 42,
                    height: 42,
                    border: "1px solid #e3e0dc",
                    bgcolor: "#fff",
                    color: "#596273",
                    transition: "all 200ms ease",
                    "&:hover": {
                      bgcolor: "#273244",
                      color: "#fff",
                      borderColor: "#273244",
                    },
                  }}
                >
                  <ArrowBackIosNewIcon fontSize="small" />
                </IconButton>

                <IconButton
                  aria-label="Next"
                  onClick={() => swiperRef.current?.slideNext()}
                  sx={{
                    width: 42,
                    height: 42,
                    border: "1px solid #e3e0dc",
                    bgcolor: "#fff",
                    color: "#596273",
                    transition: "all 200ms ease",
                    "&:hover": {
                      bgcolor: "#273244",
                      color: "#fff",
                      borderColor: "#273244",
                    },
                  }}
                >
                  <ArrowForwardIosIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            {/* Swiper + Related book */}
            <Swiper
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              spaceBetween={24}
              slidesPerView={1}
              breakpoints={{
                600: { slidesPerView: 2 },
                900: { slidesPerView: 3 },
              }}
            >
              {relatedBooks.map((relatedBook) => (
                <SwiperSlide key={relatedBook.id}>
                  <BookCard book={relatedBook} />
                </SwiperSlide>
              ))}
            </Swiper>
          </Box>
        )}
      </Container>
    </Box>
  );
}

// Helper component
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography sx={{ color: "#71839a", fontSize: 14 }}>{label}</Typography>
      <Typography
        sx={{
          mt: 0.5,
          color: "#243a54",
          fontSize: "0.9375rem",
          fontWeight: 600,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}
