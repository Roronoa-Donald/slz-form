import { call } from "./client";
import { REGIONS } from "./data";
import type { ListItem } from "./ListItem";

/** Les régions d'un pays ; vide pour un pays sans découpage. */
export function listRegions(country: string): Promise<readonly ListItem[]> {
    return call("listRegions", country, () => REGIONS[country] ?? []);
}
