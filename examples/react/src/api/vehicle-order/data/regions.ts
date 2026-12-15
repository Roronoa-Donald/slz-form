import type { ListItem } from "../ListItem";

export const REGIONS: Readonly<Record<string, readonly ListItem[]>> = {
    FR: [{ value: "idf", label: "Île-de-France" }, { value: "ara", label: "Auvergne-Rhône-Alpes" }],
    DE: [{ value: "by", label: "Bayern" }, { value: "be", label: "Berlin" }],
    ES: [{ value: "md", label: "Madrid" }],
};
