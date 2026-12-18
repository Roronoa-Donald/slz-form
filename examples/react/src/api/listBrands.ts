import { call } from "./client";
import { BRANDS } from "./data";
import type { ListItem } from "./ListItem";

export function listBrands(): Promise<readonly ListItem[]> {
    return call("listBrands", "", () => BRANDS);
}
