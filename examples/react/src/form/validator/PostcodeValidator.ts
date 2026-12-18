import { type FieldNameOf, IValidator, type ValidationContext, type ValidationReport } from "slz-form";
import { orderBehaviors } from "../orderBehaviors";
import type { VehicleOrderFields } from "../fields";

const { watched } = orderBehaviors;

export const POSTCODE_FORMAT = "Code postal invalide pour le pays de livraison";

const PATTERNS: Readonly<Record<string, RegExp>> = {
    FR: /^\d{5}$/,
    DE: /^\d{5}$/,
    ES: /^\d{5}$/,
    CH: /^\d{4}$/,
};

/** Le format dépend du pays de livraison : la règle est rejouée quand il change (B30). */
export class PostcodeValidator extends IValidator<string> {
    override readonly watch: readonly FieldNameOf<VehicleOrderFields>[] = ["deliveryCountry"];

    protected validate(value: string, report: ValidationReport, ctx: ValidationContext): void {
        const country = watched(ctx, "deliveryCountry")?.value;
        const pattern = country === undefined ? undefined : PATTERNS[country];
        report.errorIf(pattern !== undefined && !pattern.test(value.trim()), POSTCODE_FORMAT, { code: "format" });
    }
}
