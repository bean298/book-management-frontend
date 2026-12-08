import { Box, Skeleton } from "@mui/material";

export default function Loading() {
  return (
    // Loading
    <Box sx={{ display: "flex", gap: 3 }}>
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton
          key={index}
          variant="rounded"
          sx={{
            flex: {
              xs: "0 0 100%",
              sm: "0 0 calc(50% - 12px)",
              md: "0 0 calc(33.333% - 16px)",
            },
            height: 184,
            borderRadius: 3,
          }}
        />
      ))}
    </Box>
  );
}
