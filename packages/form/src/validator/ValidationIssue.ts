/**
 * Gravité d'un constat de validation.
 *
 * Seul `error` bloque. `warning` remonte à la vue sans peser sur la validité :
 * c'est ce qui permet un « ce code postal semble inhabituel » qui n'empêche pas
 * de soumettre.
 */
export type IssueSeverity = "error" | "warning";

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

export interface IssueMeta {
    readonly code?: string;
}
