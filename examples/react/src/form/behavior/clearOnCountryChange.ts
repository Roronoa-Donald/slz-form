import { type VehicleOrderFields } from "../fields";
import { extraBehaviorsFor } from "./extraBehaviorsFor";

const { clearOn } = extraBehaviorsFor<VehicleOrderFields>();

/** Vidé quand le pays de livraison change : code postal, ville, plaque. */
export const clearOnCountryChange = clearOn(["deliveryCountry"]);
