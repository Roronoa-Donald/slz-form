import { IValidator, type ValidationReport } from "slz-form";

export const EMAIL_FORMAT = "Adresse email invalide";

/** Ne s'exprime que sur une valeur non vide : un email facultatif laissé blanc passe (B56). */
export class EmailValidator extends IValidator<string> {
    protected validate(value: string, report: ValidationReport): void {
        report.errorIf(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()), EMAIL_FORMAT, { code: "format" });
    }
}
