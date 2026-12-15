const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const VIN_LETTERS: Readonly<Record<string, number>> = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
    J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
    S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9,
};

/**
 * La clé de contrôle d'un VIN (ISO 3779), telle qu'elle devrait figurer en
 * 9ᵉ position. `null` si le VIN n'a pas la forme attendue.
 */
export function vinCheckDigit(vin: string): string | null {
    const upper = vin.toUpperCase();
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(upper)) {
        return null;
    }
    let sum = 0;
    for (let i = 0; i < 17; i += 1) {
        const char = upper[i] ?? "";
        const weight = VIN_WEIGHTS[i] ?? 0;
        const value = /\d/.test(char) ? Number(char) : (VIN_LETTERS[char] ?? 0);
        sum += value * weight;
    }
    const remainder = sum % 11;
    return remainder === 10 ? "X" : String(remainder);
}
