import { compactPlate } from "./compactPlate";

/** Saisie filtrée d'une plaque : lettres, chiffres et tirets, 9 caractères au plus, stockée compacte (B62). */
export function plateInput(typed: string): string {
    return compactPlate(typed.replace(/[^A-Za-z0-9-]/g, "").slice(0, 9));
}
