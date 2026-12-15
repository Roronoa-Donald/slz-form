import type { ValidationIssue } from "./ValidationIssue";
import type { ValidatorStatus } from "./ValidatorStatus";

/** L'état publié par un validator : son statut et ses constats. */
export interface ValidatorState {
    readonly status: ValidatorStatus;
    readonly issues: readonly ValidationIssue[];
    /** Les messages bloquants seuls. Dérivé de `issues`, conservé par compatibilité. */
    readonly errors: readonly string[];
}
