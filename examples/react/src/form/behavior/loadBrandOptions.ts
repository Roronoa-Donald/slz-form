import { listBrands } from "@/api";
import { orderBehaviors } from "../orderBehaviors";

const { loadOptions } = orderBehaviors;

/** Les marques, chargées au montage (B26). */
export const loadBrandOptions = loadOptions({ field: "brand", fetch: () => listBrands() });
