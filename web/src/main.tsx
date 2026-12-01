import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";
import { buildId } from "./pendo-build.js";
import "./styles.css";

// Boot Pendo once, before anything renders. An empty visitor id lets the SDK reuse the
// previous visitor from its cookie or localStorage, or start a new anonymous visitor.
// The signed-in user is registered later with pendo.identify (see AuthContext).
pendo.initialize({
  buildId,
  visitor: { id: "" },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
