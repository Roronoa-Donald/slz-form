import { call } from "./client";
import { DEALERS } from "./data";

/** Un concessionnaire de l'annuaire externe, conservé sur l'option. */
export interface DealerRecord {
    readonly id: string;
    readonly name: string;
    readonly code: string;
    readonly address: string;
    readonly country: string;
}

/** Recherche dans l'annuaire externe par nom (B38). */
export function searchDealers(query: string): Promise<readonly DealerRecord[]> {
    return call("searchDealers", query, () => {
        const needle = query.trim().toLowerCase();
        return DEALERS.filter((dealer) => dealer.name.toLowerCase().includes(needle));
    });
}
