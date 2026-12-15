import type { ValidationIssue } from "./ValidationIssue";

export type ValidatorStatus = "pristine" | "loading" | "valid" | "error";

export interface ValidatorState {
    readonly status: ValidatorStatus;
    readonly issues: readonly ValidationIssue[];
    /** Les messages bloquants seuls. Dérivé de `issues`, conservé par compatibilité. */
    readonly errors: readonly string[];
}
