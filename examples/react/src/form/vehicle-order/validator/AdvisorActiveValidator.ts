import { IValidator, type ValidationContext, type ValidationReport } from "slz-form";
import { getAdvisor } from "@/api/vehicle-order";

export const ADVISOR_INACTIVE = "Ce conseiller n'est plus actif";

/**
 * Une référence vers un conseiller inactif bloque, même sur un champ facultatif
 * (B65) : la règle ne s'exprime que si une valeur est posée.
 */
export class AdvisorActiveValidator extends IValidator<string> {
    protected async validate(value: string, report: ValidationReport, ctx: ValidationContext): Promise<void> {
        const advisor = await getAdvisor(value);
        if (ctx.signal.aborted) {
            return;
        }
        report.errorIf(advisor !== undefined && !advisor.active, ADVISOR_INACTIVE, { code: "inactive" });
    }
}
