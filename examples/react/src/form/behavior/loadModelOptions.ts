import { listModels } from "@/api";
import { orderBehaviors } from "../orderBehaviors";

const { loadOptions } = orderBehaviors;

/** Les modèles de la marque choisie, rechargés quand elle change (B27). */
export const loadModelOptions = loadOptions({ field: "model", watch: ["brand"], fetch: ({ brand }) => listModels(brand ?? "") });
