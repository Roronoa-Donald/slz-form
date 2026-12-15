import type { VehicleOrderRecord } from "@/form/vehicle-order/record";
import { call } from "./client";
import { SAMPLE_RECORD } from "./sample";

/** L'enregistrement d'une commande, tel que le serveur le renvoie ; `undefined` si elle n'existe pas (B4). */
export function getOrder(id: string): Promise<VehicleOrderRecord | undefined> {
    return call("getOrder", id, () => (id === SAMPLE_RECORD.id ? SAMPLE_RECORD : undefined));
}
