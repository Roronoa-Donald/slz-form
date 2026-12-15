import { call } from "./client";
import { MODELS } from "./data";
import type { ListItem } from "./ListItem";

/** Les modèles d'une marque ; vide pour une marque inconnue. */
export function listModels(brand: string): Promise<readonly ListItem[]> {
    return call("listModels", brand, () => MODELS[brand] ?? []);
}
