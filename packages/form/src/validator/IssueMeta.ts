import type { ValidationIssue } from "./ValidationIssue";

/**
 * Ce qu'une règle joint à son constat : tout ce que la méthode du rapport ne
 * fournit pas déjà (`message`, `severity`). Aujourd'hui, un `code`, que la vue
 * route.
 */
export type IssueMeta = Omit<ValidationIssue, "message" | "severity">;
