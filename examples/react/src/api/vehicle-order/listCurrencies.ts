import { call } from "./client";
import { CURRENCIES } from "./data";
import type { ListItem } from "./ListItem";

/** Les devises acceptées dans un pays. */
export function listCurrencies(country: string): Promise<readonly ListItem[]> {
    return call("listCurrencies", country, () => CURRENCIES[country] ?? []);
}
