import { extraBehaviorsFor, type VehicleOrderFields } from "@/form/vehicle-order";

const { lockWhileBusy } = extraBehaviorsFor<VehicleOrderFields>();

/** Les champs du client sont figés pendant la vérification du n°, qui peut les préremplir (B22). */
export const lockWhileCheckingOrder = lockWhileBusy("orderNumber");
