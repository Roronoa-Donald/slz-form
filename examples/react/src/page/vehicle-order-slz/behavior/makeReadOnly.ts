import { extraBehaviorsFor, type VehicleOrderFields } from "@/form/vehicle-order";

const { readOnly } = extraBehaviorsFor<VehicleOrderFields>();

/** Un champ dérivé : lisible, jamais saisi. */
export const makeReadOnly = readOnly();
