import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App, { DIVE_LOG_HASH } from "./App";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Failed to find the root element");

const app = (
	<StrictMode>
		<App />
	</StrictMode>
);

// The build prerenders the home tab. A dive log link starts on another tab,
// so it renders fresh, as does the dev server's empty root.
if (rootElement.hasChildNodes() && window.location.hash !== DIVE_LOG_HASH) {
	hydrateRoot(rootElement, app);
} else {
	createRoot(rootElement).render(app);
}
