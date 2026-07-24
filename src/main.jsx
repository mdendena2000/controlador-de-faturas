import React from "react";
import { createRoot } from "react-dom/client";
import ControladorDeFaturas from "./ControladorDeFaturas.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ControladorDeFaturas />
  </React.StrictMode>
);
