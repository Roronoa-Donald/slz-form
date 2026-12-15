import { vinCheckDigit } from "./vinCheckDigit";

/** Un VIN de 17 caractères dont la clé de contrôle est la bonne (B61). */
export function isValidVin(vin: string): boolean {
    const expected = vinCheckDigit(vin);
    return expected !== null && vin.toUpperCase()[8] === expected;
}
