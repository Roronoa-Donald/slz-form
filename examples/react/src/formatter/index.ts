/**
 * Mise en forme pure, partagée par les règles et par les deux vues.
 *
 * Aucun état : ce sont des fonctions sur des chaînes. La vue formate ce qu'elle
 * affiche, le champ stocke la forme compacte, la règle est tolérante aux deux
 * (B60, B67). Une fonction par fichier.
 */
export { compactPlate } from "./compactPlate";
export { formatPlate } from "./formatPlate";
export { isValidVin } from "./isValidVin";
export { normalizePhone } from "./normalizePhone";
export { plateInput } from "./plateInput";
export { vinCheckDigit } from "./vinCheckDigit";
