import type { VehicleOrderRecord } from "@/form/record";
import { call } from "./client";
import { SAMPLE_ORDERS } from "./sample";

/** L'enregistrement d'une commande, tel que le serveur le renvoie ; `undefined` si elle n'existe pas (B4). */
export function getOrder(id: string): Promise<VehicleOrderRecord | undefined> {
    return call("getOrder", id, () => SAMPLE_ORDERS.find((order) => order.id === id));
}
