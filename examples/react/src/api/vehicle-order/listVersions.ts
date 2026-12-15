import { call } from "./client";
import { VERSIONS } from "./data";
import type { ListItem } from "./ListItem";

/** Une version, rattachée à sa catégorie : le select groupé qui écrit deux valeurs (B35). */
export interface VersionItem extends ListItem {
    readonly category: string;
}

export function listVersions(): Promise<readonly VersionItem[]> {
    return call("listVersions", "", () => VERSIONS);
}
