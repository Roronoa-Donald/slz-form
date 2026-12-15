import type { ListItem } from "../ListItem";

export const CURRENCIES: Readonly<Record<string, readonly ListItem[]>> = {
    FR: [{ value: "EUR", label: "Euro" }],
    DE: [{ value: "EUR", label: "Euro" }],
    ES: [{ value: "EUR", label: "Euro" }],
    CH: [{ value: "CHF", label: "Franc suisse" }, { value: "EUR", label: "Euro" }],
};
