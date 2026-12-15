import { extraBehaviorsFor, type VehicleOrderFields } from "@/form/vehicle-order";

const { copyMeta } = extraBehaviorsFor<VehicleOrderFields>();

/** La catégorie suit la version choisie (B35). */
export const deriveCategoryFromVersion = copyMeta("version", (version) => version.category);
