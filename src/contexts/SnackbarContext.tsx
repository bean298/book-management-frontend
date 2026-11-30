import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import AppSnackbar, {
  type SnackbarSeverity,
} from "../components/common/AppSnackbar";

// Context: mechanism sharing data between different components

type SnackbarContextValue = {
  showSnackbar: (message: string, severity?: SnackbarSeverity) => void;
};

// createContext: create a object context to share data between components
// Create a Context whose value is an object containing the showSnackbar function
const SnackbarContext = createContext<SnackbarContextValue | null>(null);

// SnackbarProvider component to give context for chil component
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info" as SnackbarSeverity,
  });

  // Open snackbar
  // useCallback: avoid create function
  const showSnackbar = useCallback(
    (message: string, severity: SnackbarSeverity = "info") => {
      setSnackbar({ open: true, message, severity });
    },
    [],
  );

  // Close snackbar
  const closeSnackbar = useCallback(() => {
    setSnackbar((current) => ({ ...current, open: false }));
  }, []);

  // Avoid create new object
  const value = useMemo(() => ({ showSnackbar }), [showSnackbar]);

  return (
    // Provide the value (object containing showSnackbar) to child components through Context
    <SnackbarContext.Provider value={value}>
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
