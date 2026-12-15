import type { ValidationIssue } from "./ValidationIssue";

/**
 * Une liste de constats, et ce qu'on en lit.
 *
 * Interne au moteur : les surfaces publiques (`ValidatorState.issues`,
 * `FieldView.issues`) exposent le tableau, cet objet porte les lectures que
 * le rapport, le validator et le snapshot faisaient chacun de leur côté.
 */
export class Issues {
    private readonly items: readonly ValidationIssue[];

    private constructor(items: readonly ValidationIssue[]) {
        this.items = items;
    }

    static from(items: readonly ValidationIssue[]): Issues {
        return new Issues(items);
    }

    get list(): readonly ValidationIssue[] {
        return this.items;
    }

    /** Les messages bloquants seuls — les avertissements n'en font pas partie. */
    get errors(): readonly string[] {
        return this.items.filter((issue) => issue.severity === "error").map((issue) => issue.message);
    }

    /** Au moins un constat bloquant. */
    get hasError(): boolean {
        return this.items.some((issue) => issue.severity === "error");
    }

    /** Un constat porte ce `code`. */
    has(code: string): boolean {
        return this.items.some((issue) => issue.code === code);
    }

    /** Mêmes constats, dans le même ordre : message, gravité et code. */
    equals(other: Issues): boolean {
        return this.items.length === other.items.length && this.items.every((issue, i) => {
            const match = other.items[i];
            return match !== undefined
                && issue.message === match.message
                && issue.severity === match.severity
                && issue.code === match.code;
        });
    }
}
