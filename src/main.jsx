import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { applyTheme, watchSystemTheme } from "./lib/theme";
import { registerServiceWorker } from "./lib/push";
import { captureInstallPrompt } from "./lib/install";

applyTheme();
watchSystemTheme();
captureInstallPrompt();
registerServiceWorker();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
