import { IValidator, type ValidationReport } from "slz-form";
import { vinError } from "./vin";

/** Somme de contrôle réelle (ISO 3779), sur un champ facultatif (B61). Le message dit quoi corriger. */
export class VinValidator extends IValidator<string> {
    protected validate(value: string, report: ValidationReport): void {
        const error = vinError(value.trim());
        if (error !== undefined) {
            report.error(error, { code: "checksum" });
        }
    }
}
