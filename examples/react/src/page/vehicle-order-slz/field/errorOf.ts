import type { ValidationIssue } from "slz-form";

/**
 * Le moteur pose un constat `unverified` quand aucune règle n'a pu rendre de
 * verdict (réseau tombé) ; son message est générique et en anglais, la vue
 * le remplace par le sien.
 */
export const UNVERIFIED_MESSAGE = "Vérification indisponible";

export const errorOf = (field: { error: string | undefined; issues: readonly ValidationIssue[] }): string | undefined =>
    field.issues.some((issue) => issue.code === "unverified") ? UNVERIFIED_MESSAGE : field.error;
