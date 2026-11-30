import AppRoutes from "./routes/AppRoutes";
import { SnackbarProvider } from "./contexts/SnackbarContext.tsx";
import { useAppDispatch, useAppSelector } from "./store/hook.ts";
import { selectInitialized, selectStatus } from "./store/auth/authSelectors";
import { meThunk } from "./store/auth/authThunks";
import { useEffect } from "react";
import { Box, CircularProgress } from "@mui/material";

function App() {
  // Redux
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectStatus);

  // Check user's authentication status when app starts
  // Recall api /me when user F5 website
  // Return initialized = true
  useEffect(() => {
    if (status === "idle") {
      dispatch(meThunk());
    }
  }, [status, dispatch]);

  // Gate: while status is "idle" | "checking" we still don't know who the user is.
  // Avoid UI bugs: Wait for the first /auth/me answer.
  const initialized = useAppSelector(selectInitialized);
  if (!initialized) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    // Snackbar
    <SnackbarProvider>
      <AppRoutes />
    </SnackbarProvider>
  );
}

export default App;
