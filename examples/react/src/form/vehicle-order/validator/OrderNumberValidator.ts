import { type FieldNameOf, IValidator, type ValidationContext, type ValidationReport } from "slz-form";
import { checkOrderNumber } from "@/api/vehicle-order";
import { orderBehaviors } from "../behaviors";
import type { VehicleOrderFields } from "../fields";

const { watched } = orderBehaviors;

export const ORDER_NUMBER_FORMAT = "Format attendu : CMD-0000";
export const ORDER_NUMBER_TAKEN = "Ce numéro de commande existe déjà";

/**
 * Le n° de commande : format, puis existence côté serveur (B46, B51).
 *
 * Il lit le **contexte** — mode et id de l'enregistrement — comme n'importe quel
 * champ observé : en édition, son propre numéro n'est pas un conflit. Les
 * règles diffèrent donc entre création et édition sans dupliquer la classe (B64).
 */
export class OrderNumberValidator extends IValidator<string> {
    override readonly watch: readonly FieldNameOf<VehicleOrderFields>[] = ["mode", "orderId"];

    protected async validate(value: string, report: ValidationReport, ctx: ValidationContext): Promise<void> {
        if (!/^CMD-\d{4}$/.test(value)) {
            report.error(ORDER_NUMBER_FORMAT, { code: "format" });
            return;
        }
        const mode = watched(ctx, "mode")?.value ?? "create";
        const orderId = watched(ctx, "orderId")?.value ?? "";
        const check = await checkOrderNumber(value, { mode, orderId });
        if (ctx.signal.aborted) {
            return;
        }
        report.errorIf(check.status === "taken", ORDER_NUMBER_TAKEN, { code: "taken" });
    }
}
