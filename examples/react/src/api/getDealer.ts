import { call } from "./client";
import { DEALERS } from "./data";
import type { DealerRecord } from "./searchDealers";

/** Un concessionnaire par son id, `undefined` s'il n'existe pas. */
export function getDealer(id: string): Promise<DealerRecord | undefined> {
    return call("getDealer", id, () => DEALERS.find((dealer) => dealer.id === id));
}
