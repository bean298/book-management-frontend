import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import defaultBackground from "../assets/auth/bookstore.jpg";

interface AuthLayoutProps {
  eyebrow: string;
  heading: string;
  description: string;
  note: string;
  //ReactNode: Represents any valid React child: string, number, element, component, ...
  children: ReactNode;
  backgroundImage?: string;
}

export default function AuthLayout({
  eyebrow,
  heading,
  description,
  note,
  children,
  backgroundImage = defaultBackground,
}: AuthLayoutProps) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr", //small screen: 1column
          md: "1.05fr 1fr", //medium screen: 2columns
        },
        minHeight: "100dvh",
        bgcolor: "#fbfaf8",
      }}
    >
      {/* ───────── Left: hero ───────── */}
      <Box
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 4,
          p: { xs: 3, sm: 4, md: 6 },
          minHeight: { xs: 280, md: "100dvh" },
          color: "#fff",
          overflow: "hidden",
          backgroundImage: `linear-gradient(155deg, rgba(15,23,42,0.94) 0%, rgba(15,23,42,0.62) 45%, rgba(38,59,91,0.42) 100%), url(${backgroundImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Brand & Icon */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              width: 34,
              height: 34,
              borderRadius: 2,
              bgcolor: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.22)",
            }}
          >
            <MenuBookOutlinedIcon fontSize="small" />
          </Box>

          <Typography
            sx={{ fontSize: 15, fontWeight: 600, letterSpacing: 0.2 }}
          >
            Book Store
          </Typography>
        </Box>

        {/* Heading % description */}
        <Box sx={{ position: "relative", maxWidth: 460 }}>
          <Box
            component="span"
            sx={{
              display: "inline-block",
              px: 1.5, //Padding left-rigth
              py: 0.5, //Padding top-bottom
              mb: 2.5,
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1.6,
              color: "#f0cfa4",
              border: "1px solid rgba(240, 207, 164, 0.45)",
              bgcolor: "rgba(240, 207, 164, 0.08)",
            }}
          >
            {eyebrow}
          </Box>

          <Typography
            component="h1"
            sx={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: { xs: 30, sm: 38, md: 44 },
              lineHeight: 1.12,
              fontWeight: 700,
              letterSpacing: -0.5,
            }}
          >
            {heading}
          </Typography>

          <Typography
            sx={{
              mt: 2,
              fontSize: 15,
              lineHeight: 1.75,
              color: "rgba(255,255,255,0.74)",
            }}
          >
            {description}
          </Typography>
        </Box>

        {/* Footer note */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            fontSize: 12,
            color: "rgba(255,255,255,0.6)",
          }}
        >
          <Box
            sx={{ width: 28, height: 1, bgcolor: "rgba(255,255,255,0.35)" }}
          />
          {note}
        </Box>
      </Box>

      {/* ───────── Right: form card ───────── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 2, sm: 4 }, //Padding horizontal
          py: { xs: 4, md: 8 }, //Padding vertical
          position: "relative",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 500,
            p: { xs: 0, sm: 4 },
            borderRadius: { xs: 0, sm: "24px" },
            bgcolor: "#fff",
            border: { xs: 0, sm: "1px solid" },
            borderColor: "divider",
            boxShadow: { xs: "none", sm: "0 24px 60px rgba(15, 23, 42, 0.08)" },
            position: "relative",
            overflow: "hidden",
            //Decorative gradient line at the top of card
            "&::before": {
              content: '""',
              position: "absolute",
              inset: "0 0 auto 0",
              height: 3,
              background:
                "linear-gradient(90deg, #263244 0%, #b9785b 60%, #e2b071 100%)",
            },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
