import type { OptionPackRecord } from "../listOptionPacks";

export const OPTION_PACKS: readonly OptionPackRecord[] = [
    { id: "none", label: "Aucun pack", gps: false, sunroof: false },
    { id: "nav", label: "Pack navigation", gps: true, sunroof: false },
    { id: "sky", label: "Pack ciel ouvert", gps: false, sunroof: true },
    { id: "full", label: "Pack complet", gps: true, sunroof: true },
];
