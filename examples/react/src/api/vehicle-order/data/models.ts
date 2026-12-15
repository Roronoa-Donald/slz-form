import type { ListItem } from "../ListItem";

export const MODELS: Readonly<Record<string, readonly ListItem[]>> = {
    aurora: [{ value: "aurora-city", label: "City" }, { value: "aurora-gt", label: "GT" }],
    borea: [{ value: "borea-van", label: "Van" }],
    cometa: [{ value: "cometa-x", label: "X" }, { value: "cometa-xl", label: "XL" }, { value: "cometa-xs", label: "XS" }],
};
