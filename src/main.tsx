import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import "./styles/tokens.css";
import "./styles/global.css";
import { App } from "./App.tsx";

// Starts when the page has loaded, because it downloads everything for offline use, pictures included. Does nothing in a
// build for the portal: vite.config.ts disables the service worker there.
registerSW();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
