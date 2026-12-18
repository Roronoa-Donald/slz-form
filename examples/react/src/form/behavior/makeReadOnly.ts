import { type VehicleOrderFields } from "../fields";
import { extraBehaviorsFor } from "./extraBehaviorsFor";

const { readOnly } = extraBehaviorsFor<VehicleOrderFields>();

/** Un champ dérivé : lisible, jamais saisi. */
export const makeReadOnly = readOnly();
