/**
 * Gravité d'un constat de validation.
 *
 * Seul `error` bloque. `warning` remonte à la vue sans peser sur la validité :
 * c'est ce qui permet un « ce code postal semble inhabituel » qui n'empêche pas
 * de soumettre.
 */
export type IssueSeverity = "error" | "warning";
