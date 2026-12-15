import type { VehicleOrderPatch, VehicleOrderPayload } from "@/form/vehicle-order/payload";
import { call, onReset } from "./client";

export interface SavedOrder {
    readonly id: string;
    readonly payload: VehicleOrderPayload | VehicleOrderPatch;
}

const saved: SavedOrder[] = [];
onReset(() => saved.splice(0));

/** Ce que le serveur a enregistré depuis le dernier `resetApi`. */
export function savedOrders(): readonly SavedOrder[] {
    return saved;
}

/**
 * Enregistre une commande : le payload complet (PUT), ou le seul financement
 * (PATCH) qu'envoie sur le web un profil autre que chef des ventes en édition (B73).
 */
export function saveOrder(payload: VehicleOrderPayload | VehicleOrderPatch): Promise<SavedOrder> {
    return call("saveOrder", "number" in payload ? String(payload.number) : "", () => {
        const order = { id: `o-${saved.length + 1}`, payload };
        saved.push(order);
        return order;
    });
}
