import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// index.css primeiro: os estilos dos componentes vêm depois e podem sobrescrevê-lo.
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
