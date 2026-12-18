import { call } from "./client";
import { DEALERS } from "./data";
import type { DealerRecord } from "./searchDealers";

/** Recherche dans l'annuaire externe par début de code. */
export function searchDealersByCode(code: string): Promise<readonly DealerRecord[]> {
    return call("searchDealersByCode", code, () => {
        const needle = code.trim().toUpperCase();
        return DEALERS.filter((dealer) => dealer.code.startsWith(needle));
    });
}
