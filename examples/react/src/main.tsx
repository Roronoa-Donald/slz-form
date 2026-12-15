import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { configureApi, demoLatency } from "@/api/vehicle-order";
import App from "./App";

// L'API simulée est configurée une fois pour toute l'application : des latences
// réalistes, pour que les états de chargement se voient à l'écran.
configureApi({ latency: demoLatency });

const root = document.getElementById("root");
if (root === null) {
    throw new Error("[demo] élément #root introuvable");
}

createRoot(root).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
