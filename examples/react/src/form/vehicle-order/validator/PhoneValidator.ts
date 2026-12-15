import { IValidator, type ValidationReport } from "slz-form";
import { normalizePhone } from "@/formatter";

export const PHONE_FORMAT = "Numéro de téléphone invalide";

/**
 * Trois états (B58) : vide valide, invalide, ou normalisable. La normalisation
 * n'est pas encodée dans la valeur stockée — le validator juge, la mise en
 * forme se fait au chargement et à l'envoi (B59).
 */
export class PhoneValidator extends IValidator<string> {
    protected validate(value: string, report: ValidationReport): void {
        report.errorIf(normalizePhone(value) === null, PHONE_FORMAT, { code: "format" });
    }
}
