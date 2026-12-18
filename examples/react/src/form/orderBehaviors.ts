import { behaviorsFor } from "slz-form";
import type { VehicleOrderFields } from "./fields";

/**
 * Les helpers du moteur liés à la carte des champs de la commande. Aucune
 * instance : la carte suffit, et validateurs comme behaviors écrits à la main
 * lisent les champs observés typés par `watched`.
 */
export const orderBehaviors = behaviorsFor<VehicleOrderFields>();
