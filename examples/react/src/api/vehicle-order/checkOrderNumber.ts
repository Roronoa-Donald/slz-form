import type { OrderMode } from "@/form/vehicle-order/fields";
import { call, onReset } from "./client";
import { DRAFTS, TAKEN_ORDER_NUMBERS } from "./data";

export interface Customer {
    readonly email: string;
    readonly phone: string;
    readonly contact: string;
}

/** Ce que répond la vérification d'un n° de commande (B46). */
export type OrderNumberCheck =
    | { readonly status: "free" }
    | { readonly status: "taken" }
    | { readonly status: "draft"; readonly customer: Customer };

/**
 * Cache client des vérifications : un même numéro n'est vérifié qu'une fois,
 * même si quatre champs le demandent — le validator et les trois
 * préremplissages du client. Un échec n'est pas conservé.
 */
const checks = new Map<string, Promise<OrderNumberCheck>>();
onReset(() => checks.clear());

/** Vérifie l'existence d'un n° : libre, pris, ou brouillon à reprendre (B46). */
export function checkOrderNumber(orderNumber: string, params: { mode: OrderMode; orderId: string }): Promise<OrderNumberCheck> {
    const key = `${orderNumber}|${params.mode}|${params.orderId}`;
    const cached = checks.get(key);
    if (cached) {
        return cached;
    }
    const pending = checkUncached(orderNumber, params);
    checks.set(key, pending);
    pending.catch(() => checks.delete(key));
    return pending;
}

function checkUncached(orderNumber: string, params: { mode: OrderMode; orderId: string }): Promise<OrderNumberCheck> {
    return call("checkOrderNumber", orderNumber, () => {
        // En édition, son propre numéro n'est jamais un conflit.
        if (params.mode === "edit" && orderNumber === params.orderId) {
            return { status: "free" };
        }
        if (TAKEN_ORDER_NUMBERS.includes(orderNumber)) {
            return { status: "taken" };
        }
        const draft = DRAFTS[orderNumber];
        return draft ? { status: "draft", customer: draft } : { status: "free" };
    });
}
