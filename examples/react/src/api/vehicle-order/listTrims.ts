import { call } from "./client";
import { TRIMS } from "./data";
import type { ListItem } from "./ListItem";

/** Les finitions d'un modèle ; vide pour un modèle inconnu. */
export function listTrims(model: string): Promise<readonly ListItem[]> {
    return call("listTrims", model, () => TRIMS[model] ?? []);
}
