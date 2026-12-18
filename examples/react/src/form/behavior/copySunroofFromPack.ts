import { type VehicleOrderFields } from "../fields";
import { extraBehaviorsFor } from "./extraBehaviorsFor";

const { copyMeta } = extraBehaviorsFor<VehicleOrderFields>();

/** Le composite alimente deux booléens : le toit ouvrant observe le pack et écrit chez lui (B34). */
export const copySunroofFromPack = copyMeta("optionPack", (pack) => pack.sunroof);
