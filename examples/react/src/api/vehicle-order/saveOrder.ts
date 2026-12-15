import { call, onReset } from "./client";

export interface SavedOrder {
    readonly id: string;
    readonly payload: object;
}

const saved: SavedOrder[] = [];
onReset(() => saved.splice(0));

/** Ce que le serveur a enregistré depuis le dernier `resetApi`. */
export function savedOrders(): readonly SavedOrder[] {
    return saved;
}

/** Envoie une commande, en création (PUT) comme en édition (PATCH) : le serveur ne fait pas la différence ici. */
export function saveOrder(payload: object): Promise<SavedOrder> {
    return call("saveOrder", "number" in payload ? String(payload.number) : "", () => {
        const order = { id: `o-${saved.length + 1}`, payload };
        saved.push(order);
        return order;
    });
}
