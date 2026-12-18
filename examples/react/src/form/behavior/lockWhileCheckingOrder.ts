import { type VehicleOrderFields } from "../fields";
import { extraBehaviorsFor } from "./extraBehaviorsFor";

const { lockWhileBusy } = extraBehaviorsFor<VehicleOrderFields>();

/** Les champs du client sont figés pendant la vérification du n°, qui peut les préremplir (B22). */
export const lockWhileCheckingOrder = lockWhileBusy("orderNumber");
