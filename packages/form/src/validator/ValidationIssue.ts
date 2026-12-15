import type { IssueSeverity } from "./IssueSeverity";

/**
 * Un constat de validation.
 *
 * `code` est le point d'accroche du consommateur : router vers une snackbar
 * plutôt que sous le champ, traduire, regrouper. Le moteur le transporte et ne
 * s'en sert jamais — décider de l'affichage n'est pas son travail.
 */
export interface ValidationIssue {
    readonly message: string;
    readonly severity: IssueSeverity;
    readonly code?: string;
}
