import AppRoutes from "./routes/AppRoutes";
import { SnackbarProvider } from "./contexts/SnackbarContext.tsx";

function App() {
  return (
    // Snackbar
    <SnackbarProvider>
      <AppRoutes />
    </SnackbarProvider>
  );
}

export default App;
