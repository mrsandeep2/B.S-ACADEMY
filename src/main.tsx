import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const rootElement = document.getElementById("root");

if (rootElement) {
	createRoot(rootElement).render(<App />);

	const hideBootLoader = () => {
		const bootLoader = document.getElementById("boot-loader");
		if (!bootLoader) return;

		bootLoader.classList.add("boot-loader-hide");
		window.setTimeout(() => {
			bootLoader.remove();
		}, 320);
	};

	window.setTimeout(hideBootLoader, 3000);
}
