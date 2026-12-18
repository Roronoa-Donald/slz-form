import { call } from "./client";
import { DEALERSHIPS } from "./data";
import type { ListItem } from "./ListItem";

/**
 * Les concessions de rattachement d'un pays. `orderId` est la commande
 * courante : ce qu'elle a ouvert n'est pas éligible pour elle (B43).
 */
export function listDealerships(params: { country: string; orderId: string }): Promise<readonly ListItem[]> {
    return call("listDealerships", `${params.country}|${params.orderId}`, () =>
        DEALERSHIPS
            .filter((dealership) => dealership.country === params.country)
            .filter((dealership) => params.orderId === "" || dealership.openedByOrder !== params.orderId)
            .map(({ value, label }) => ({ value, label })),
    );
}
