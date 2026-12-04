import type { Book } from "../../types/book";
import { Box, Card, Typography } from "@mui/material";
import formatMoney from "../../utils/formatMoney";
import { Link as RouterLink } from "react-router";

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  return (
    <Card
      component="article"
      variant="outlined"
      sx={{
        height: "100%",
        p: 1.25,
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        borderColor: "divider",
        bgcolor: "background.paper",
        transition:
          "transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.09)",
          borderColor: "#344767",
        },
        "&:hover .book-cover": {
          transform: "scale(1.03)",
        },
        mt: 1,
      }}
    >
      <Box
        component={RouterLink}
        to={`/books/${book.slug}`}
        sx={{ color: "inherit", textDecoration: "none" }}
      >
        <Box
          sx={{
            overflow: "hidden",
            borderRadius: 1.5,
          }}
        ></Box>
        {/* Image */}
        <Box
          component="img"
          className="book-cover"
          src={book.cover_image}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          sx={{
            width: "100%",
            aspectRatio: "3 / 3", //Width: 200px, Height: 200px
            objectFit: "cover",
            display: "block",
            borderRadius: 1.5,
            bgcolor: "#f3f4f6",
            transition: "transform 300ms ease",
          }}
        />

        {/* Title */}
        <Typography
          component="h3"
          variant="body2"
          title={book.title}
          sx={{
            mt: 1.25,
            fontWeight: 700,
            lineHeight: 1.4,
            minHeight: "2.8em",
            display: "-webkit-box",
            overflow: "hidden",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2,
          }}
        >
          {book.title}
        </Typography>

        {/* Year */}
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
          {book.published_year}
        </Typography>

        {/* Description */}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            mt: 1,
            flexGrow: 1,
            minHeight: 34,
            lineHeight: 1.5,
            display: "-webkit-box",
            overflow: "hidden",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2, //Maximum of 2 lines
          }}
        >
          {book.description}
        </Typography>

        {/* BTN */}
        <Box
          sx={{
            mt: "auto",
            pt: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography
            variant="body2"
            sx={{ fontWeight: 700, color: "#263b5b", lineHeight: 1.3 }}
          >
            {formatMoney(book.price)}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}
