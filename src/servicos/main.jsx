import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { ServicesPage } from "./ServicesPage.jsx";
import "../styles.css";
import "./services.css";

// Older links to sections exclusive to the portfolio still arrive at the root.
const portfolioAnchors = new Set(["#negocios", "#reconhecimento", "#selected-work-title", "#fit-title", "#business-title", "#recognition-title"]);
function openPortfolioSection() {
  if (portfolioAnchors.has(location.hash)) {
    location.replace("/portfolio/" + location.search + location.hash);
  }
}
openPortfolioSection();
window.addEventListener("hashchange", openPortfolioSection);

const root = document.getElementById("root");
const page = <StrictMode><ServicesPage /></StrictMode>;
if (root.hasChildNodes()) hydrateRoot(root, page);
else createRoot(root).render(page);
