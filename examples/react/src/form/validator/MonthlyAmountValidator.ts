import { type FieldNameOf, IValidator, type ValidationContext, type ValidationReport } from "slz-form";
import { orderBehaviors } from "../orderBehaviors";
import type { VehicleOrderFields } from "../fields";

const { watched } = orderBehaviors;

export const AMOUNT_REQUIRED = "Montant obligatoire quand un financement est demandé";
export const AMOUNT_POSITIVE = "Le montant doit être strictement positif";

/**
 * « Obligatoire si » : la règle décide elle-même de l'obligation, donc elle
 * demande à voir les valeurs vides (`validateWhenEmpty`) et observe le champ
 * qui la conditionne.
 */
export class MonthlyAmountValidator extends IValidator<number> {
    override readonly watch: readonly FieldNameOf<VehicleOrderFields>[] = ["financing"];
    override readonly validateWhenEmpty = true;

    protected validate(value: number | undefined, report: ValidationReport, ctx: ValidationContext): void {
        const financing = watched(ctx, "financing")?.value === true;
        if (value === undefined) {
            report.errorIf(financing, AMOUNT_REQUIRED, { code: "required" });
            return;
        }
        report.errorIf(!(value > 0), AMOUNT_POSITIVE, { code: "range" });
    }
}
