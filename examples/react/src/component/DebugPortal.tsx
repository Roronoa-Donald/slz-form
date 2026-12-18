import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { debugDrawerBody } from "./debugDrawerBody";

/**
 * Ce qu'une page montre dans le tiroir d'inspection. Rendu par la page, qui
 * seule sait le produire, mais affiché dans le tiroir de la coquille : la page
 * change, le tiroir reste ouvert.
 */
export function DebugPortal({ children }: { children: ReactNode }) {
    return createPortal(children, debugDrawerBody());
}
