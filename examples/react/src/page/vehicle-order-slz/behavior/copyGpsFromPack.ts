import { extraBehaviorsFor, type VehicleOrderFields } from "@/form/vehicle-order";

const { copyMeta } = extraBehaviorsFor<VehicleOrderFields>();

/** Le composite alimente deux booléens : le GPS observe le pack et écrit chez lui (B34). */
export const copyGpsFromPack = copyMeta("optionPack", (pack) => pack.gps);
