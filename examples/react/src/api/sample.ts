import type { VehicleOrderRecord } from "@/form/record";

/** L'enregistrement que l'édition charge le plus souvent, dans les deux implémentations. */
export const SAMPLE_RECORD: VehicleOrderRecord = {
    id: "CMD-1001",
    number: "CMD-1001",
    customerEmail: "ada@example.com",
    customerPhone: "06 12 34 56 78",
    customerContact: "Ada Lovelace",
    deliveryCountry: "FR",
    postcode: "69001",
    deliveryCity: "Lyon",
    plate: "AB123CD",
    brand: "aurora",
    model: "aurora-city",
    trim: "comfort",
    optionPack: "nav",
    version: "suv-2.0",
    vin: "1HGCM82633A004352",
    advisorId: "a-4",
    dealershipId: "s-fr-2",
    financing: { monthlyAmount: 350, currency: "EUR" },
    delivered: false,
};

/** Une seconde commande, livrée en Suisse : la première devise proposée n'y est pas celle enregistrée (B33). */
export const SWISS_RECORD: VehicleOrderRecord = {
    ...SAMPLE_RECORD,
    id: "CMD-1002",
    number: "CMD-1002",
    customerEmail: "grace@example.com",
    customerContact: "Grace Hopper",
    deliveryCountry: "CH",
    postcode: "1200",
    deliveryCity: undefined,
    plate: "ZZ999ZZ",
};

/** Les commandes que la fausse API connaît ; la page propose de les ouvrir. */
export const SAMPLE_ORDERS: readonly VehicleOrderRecord[] = [SAMPLE_RECORD, SWISS_RECORD];
