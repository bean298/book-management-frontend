import { createContext, useContext, useState, type ReactNode } from "react";
import AppSnackbar, {
  type SnackbarSeverity,
} from "../components/common/AppSnackbar";

// Context: mechanism sharing data between different components

type SnackbarContextValue = {
  showSnackbar: (message: string, severity?: SnackbarSeverity) => void;
};

// createContext: create a context to share data
// SnackbarContext: will have a obj contain function showSnackbar()
const SnackbarContext = createContext<SnackbarContextValue | null>(null);

// SnackbarProvider component to give context for chil component
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info" as SnackbarSeverity,
  });

  // Open snackbar
  const showSnackbar = (
    message: string,
    severity: SnackbarSeverity = "info",
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  // Close snackbar
  const closeSnackbar = () => {
    setSnackbar((current) => ({ ...current, open: false }));
  };

  return (
    // Pass function reference (showSnackbar) into context
    <SnackbarContext.Provider value={{ showSnackbar }}>
      {children}

      {/* Notification */}
      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={closeSnackbar}
      />
    </SnackbarContext.Provider>
  );
}

// Function to useContext
export function useSnackbar() {
  // Pass SnackbarContext into useContext() so React can understand what Context should take data from
  const context = useContext(SnackbarContext);

  if (!context) {
    throw new Error("useSnackbar must be used inside SnackbarProvider.");
  }

  return context;
}
