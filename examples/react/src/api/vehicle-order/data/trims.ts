import type { ListItem } from "../ListItem";

export const TRIMS: Readonly<Record<string, readonly ListItem[]>> = {
    "aurora-city": [{ value: "base", label: "Base" }, { value: "comfort", label: "Comfort" }],
    "aurora-gt": [{ value: "sport", label: "Sport" }],
    "borea-van": [{ value: "cargo", label: "Cargo" }, { value: "crew", label: "Crew" }],
    "cometa-x": [{ value: "base", label: "Base" }],
    "cometa-xl": [{ value: "base", label: "Base" }, { value: "premium", label: "Premium" }],
    "cometa-xs": [{ value: "base", label: "Base" }],
};
