import type { VehicleOrderRecord } from "@/form/vehicle-order/record";

/** L'enregistrement que l'onglet « modification » charge, dans les deux implémentations. */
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
