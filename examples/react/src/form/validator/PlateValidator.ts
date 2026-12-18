import { type FieldNameOf, IValidator, type ValidationContext, type ValidationReport } from "slz-form";
import { orderBehaviors } from "../orderBehaviors";
import type { VehicleOrderFields } from "../fields";
import { compactPlate } from "@/formatter";

const { watched } = orderBehaviors;

export const PLATE_FORMAT = "Plaque invalide pour le pays de livraison";

const PATTERNS: Readonly<Record<string, RegExp>> = {
    FR: /^[A-Z]{2}\d{3}[A-Z]{2}$/,
    DE: /^[A-Z]{1,3}[A-Z]{1,2}\d{1,4}$/,
};
const FALLBACK = /^[A-Z0-9]{4,10}$/;

/**
 * Tolérante aux deux formes — `AB-123-CD` comme `AB123CD` — puisque la vue
 * formate et que le champ stocke compact (B60). Le pays décide du motif (B30).
 */
export class PlateValidator extends IValidator<string> {
    override readonly watch: readonly FieldNameOf<VehicleOrderFields>[] = ["deliveryCountry"];

    protected validate(value: string, report: ValidationReport, ctx: ValidationContext): void {
        const country = watched(ctx, "deliveryCountry")?.value;
        const pattern = (country === undefined ? undefined : PATTERNS[country]) ?? FALLBACK;
        report.errorIf(!pattern.test(compactPlate(value)), PLATE_FORMAT, { code: "format" });
    }
}
