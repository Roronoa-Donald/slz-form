import type { BehaviorContext, IBehavior } from "slz-form";
import { nextOrderNumber } from "@/api/vehicle-order";
import { context } from "./context";

/**
 * Numérotation automatique, en création : attribué au montage, verrouillé
 * pendant l'appel, repli silencieux sur la saisie si l'appel échoue (B23, B52).
 * Le mode et le toggle sont lus quand le montage rejoue, et le mode est relu
 * après l'appel : une ouverture en édition pendant l'attente ne pose rien. En
 * édition le numéro existe, rien n'est demandé, et `reset(valeur)` ne
 * l'écrase pas. Écrit à la main parce que `prefill` ne relit pas le contexte
 * après son appel.
 */
export const assignOrderNumber: IBehavior<string> = {
    onMount: async (ctx: BehaviorContext<string>) => {
        if (context("mode") !== "create" || context("autoNumbering") !== true || ctx.getValue() !== undefined) {
            return ctx.state.idle().unlock();
        }
        ctx.push(ctx.state.loading().lock());
        try {
            const number = await nextOrderNumber();
            if (!ctx.signal.aborted && context("mode") === "create" && ctx.getValue() === undefined) {
                ctx.setValue(number);
            }
        } catch {
            // Le champ reste libre : un numéro non attribué n'est pas une erreur de validation.
        }
        return ctx.state.idle().unlock();
    },
};
