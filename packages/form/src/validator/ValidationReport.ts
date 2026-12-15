import { Issues } from "./Issues";
import type { IssueMeta, ValidationIssue } from "./ValidationIssue";

/**
 * Collecteur de constats remis à `validate`, propre à **une seule exécution**.
 *
 * Rien n'est accumulé sur l'instance du validator : deux validations async
 * concurrentes entremêleraient leurs messages sinon.
 */
export class ValidationReport {
    private readonly collected: ValidationIssue[] = [];
    private failed = false;

    error(message: string, meta?: IssueMeta): this {
        this.collected.push({ message, severity: "error", code: meta?.code });
        return this;
    }

    errorIf(invalid: boolean, message: string, meta?: IssueMeta): this {
        if (invalid) {
            this.error(message, meta);
        }
        return this;
    }

    /** Signale sans bloquer : `isValid` ignore les avertissements. */
    warn(message: string, meta?: IssueMeta): this {
        this.collected.push({ message, severity: "warning", code: meta?.code });
        return this;
    }

    warnIf(suspect: boolean, message: string, meta?: IssueMeta): this {
        if (suspect) {
            this.warn(message, meta);
        }
        return this;
    }

    /**
     * Marque la passe comme **interrompue** : une règle n'a pas pu conclure.
     *
     * Ce qui a été collecté reste vrai — un refus est un refus. Mais
     * l'**absence** de refus ne prouve plus rien, et ne doit donc pas être
     * publiée comme un verdict de validité.
     */
    fail(): this {
        this.failed = true;
        return this;
    }

    get interrupted(): boolean {
        return this.failed;
    }

    /** Reprend des constats déjà formés — utilisé par la composition. */
    add(issues: Iterable<ValidationIssue>): this {
        for (const issue of issues) {
            this.collected.push(issue);
        }
        return this;
    }

    get issues(): readonly ValidationIssue[] {
        return this.collected;
    }

    /** Ce qui a été collecté, comme objet. */
    get collectedIssues(): Issues {
        return Issues.from(this.collected);
    }

    get errors(): readonly string[] {
        return this.collectedIssues.errors;
    }

    get hasError(): boolean {
        return this.collectedIssues.hasError;
    }
}
