import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { ServicesPage } from "./ServicesPage.jsx";
import "../styles.css";
import "./services.css";

const root = document.getElementById("root");
const page = <StrictMode><ServicesPage /></StrictMode>;
if (root.hasChildNodes()) hydrateRoot(root, page);
else createRoot(root).render(page);
