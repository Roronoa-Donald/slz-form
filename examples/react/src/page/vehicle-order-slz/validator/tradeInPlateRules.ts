import { PlateValidator } from "@/form/vehicle-order";

/** La plaque reprise est validée contre le pays de livraison, comme la plaque du véhicule : la spécification n'en connaît pas d'autre. */
export const tradeInPlateRules = new PlateValidator();
