import { extraBehaviorsFor, type VehicleOrderFields } from "@/form/vehicle-order";

const { clearOn } = extraBehaviorsFor<VehicleOrderFields>();

/** Vidé quand le pays de livraison change : code postal, ville, plaque. */
export const clearOnCountryChange = clearOn(["deliveryCountry"]);
