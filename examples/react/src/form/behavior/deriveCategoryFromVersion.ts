import { type VehicleOrderFields } from "../fields";
import { extraBehaviorsFor } from "./extraBehaviorsFor";

const { copyMeta } = extraBehaviorsFor<VehicleOrderFields>();

/** La catégorie suit la version choisie (B35). */
export const deriveCategoryFromVersion = copyMeta("version", (version) => version.category);
