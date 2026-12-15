import { listBrands } from "@/api/vehicle-order";
import { orderBehaviors } from "@/form/vehicle-order";

const { loadOptions } = orderBehaviors;

/** Les marques, chargées au montage (B26). */
export const loadBrandOptions = loadOptions({ field: "brand", fetch: () => listBrands() });
