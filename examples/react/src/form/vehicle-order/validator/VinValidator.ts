import { IValidator, type ValidationReport } from "slz-form";
import { isValidVin } from "@/form/vehicle-order/vin";

export const VIN_INVALID = "VIN invalide : 17 caractères et une clé de contrôle correcte";

/** Somme de contrôle réelle (ISO 3779), sur un champ facultatif (B61). */
export class VinValidator extends IValidator<string> {
    protected validate(value: string, report: ValidationReport): void {
        report.errorIf(!isValidVin(value.trim()), VIN_INVALID, { code: "checksum" });
    }
}
