/**
 * Un téléphone à trois états (B58, B59) : vide reste vide, une forme nationale
 * française passe en E.164, et une forme déjà normalisée reste telle quelle.
 * Renvoie `null` quand la saisie ne ressemble à rien de connu.
 */
export function normalizePhone(input: string): string | null {
    const digits = input.replace(/[\s.\-()]/g, "");
    if (digits === "") {
        return "";
    }
    if (/^\+\d{8,15}$/.test(digits)) {
        return digits;
    }
    if (/^0\d{9}$/.test(digits)) {
        return `+33${digits.slice(1)}`;
    }
    return null;
}
