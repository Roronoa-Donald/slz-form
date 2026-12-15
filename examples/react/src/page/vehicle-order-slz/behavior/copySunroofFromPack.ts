import { extraBehaviorsFor, type VehicleOrderFields } from "@/form/vehicle-order";

const { copyMeta } = extraBehaviorsFor<VehicleOrderFields>();

/** Le composite alimente deux booléens : le toit ouvrant observe le pack et écrit chez lui (B34). */
export const copySunroofFromPack = copyMeta("optionPack", (pack) => pack.sunroof);
