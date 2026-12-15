import { createContext, useContext } from "react";
import type { BoundOrder } from "./order";

/**
 * La commande en cours — création ou édition — pour les composants de champ.
 * Les hooks sont déjà liés au formulaire : un champ ne nomme jamais son form.
 */
export const OrderContext = createContext<BoundOrder | null>(null);

export function useOrder(): BoundOrder {
    const order = useContext(OrderContext);
    if (order === null) {
        throw new Error("useOrder() s'utilise sous <OrderContext.Provider>");
    }
    return order;
}
