import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./index.css";
import App from "./App.tsx";
import { store } from "./store/store";
import { Provider } from "react-redux";
import { setSessionExpiredHandler } from "./services/apiClient.ts";
import { sessionExpired } from "./store/auth/authSlice";

// Handler when token expired and set status into unauthenticated
setSessionExpiredHandler(() => store.dispatch(sessionExpired()));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      {/* Browser Router */}
      <BrowserRouter>
        {/* Webapp */}
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
