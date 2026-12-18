import type { AdvisorRecord } from "./listAdvisors";
import type { Customer } from "./checkOrderNumber";
import type { DealerRecord } from "./searchDealers";
import type { ListItem } from "./ListItem";
import type { OptionPackRecord } from "./listOptionPacks";
import type { VersionItem } from "./listVersions";

/** Les données de la fausse API, en mémoire. */

export const ADVISORS: readonly AdvisorRecord[] = [
    { id: "a-1", name: "Ada", active: true },
    { id: "a-2", name: "Grace", active: true },
    { id: "a-3", name: "Alan", active: false },
    { id: "a-4", name: "Linus", active: true },
];

export const BRANDS: readonly ListItem[] = [
    { value: "aurora", label: "Aurora" },
    { value: "borea", label: "Borea" },
    { value: "cometa", label: "Cometa" },
];

export const CURRENCIES: Readonly<Record<string, readonly ListItem[]>> = {
    FR: [{ value: "EUR", label: "Euro" }],
    DE: [{ value: "EUR", label: "Euro" }],
    ES: [{ value: "EUR", label: "Euro" }],
    CH: [{ value: "CHF", label: "Franc suisse" }, { value: "EUR", label: "Euro" }],
};

export const DEALERS: readonly DealerRecord[] = [
    { id: "d-1", name: "Garage du Lac", code: "LAC01", address: "1 quai du Lac, Annecy", country: "FR" },
    { id: "d-2", name: "Garage de la Gare", code: "GAR02", address: "2 place de la Gare, Lyon", country: "FR" },
    { id: "d-3", name: "Autohaus Nord", code: "NOR03", address: "3 Nordstraße, Berlin", country: "DE" },
    { id: "d-4", name: "Motor Sur", code: "SUR04", address: "4 calle del Sur, Madrid", country: "ES" },
];

export interface DealershipRow extends ListItem {
    readonly country: string;
    /** La commande qui a ouvert cette concession : elle ne peut pas en devenir la concession de rattachement (B43). */
    readonly openedByOrder?: string;
}

export const DEALERSHIPS: readonly DealershipRow[] = [
    { value: "s-fr-1", label: "Concession Paris", country: "FR", openedByOrder: "CMD-1001" },
    { value: "s-fr-2", label: "Concession Lyon", country: "FR" },
    { value: "s-de-1", label: "Niederlassung Berlin", country: "DE" },
    { value: "s-es-1", label: "Concesionario Madrid", country: "ES" },
];

export const MODELS: Readonly<Record<string, readonly ListItem[]>> = {
    aurora: [{ value: "aurora-city", label: "City" }, { value: "aurora-gt", label: "GT" }],
    borea: [{ value: "borea-van", label: "Van" }],
    cometa: [{ value: "cometa-x", label: "X" }, { value: "cometa-xl", label: "XL" }, { value: "cometa-xs", label: "XS" }],
};

export const OPTION_PACKS: readonly OptionPackRecord[] = [
    { id: "none", label: "Aucun pack", gps: false, sunroof: false },
    { id: "nav", label: "Pack navigation", gps: true, sunroof: false },
    { id: "sky", label: "Pack ciel ouvert", gps: false, sunroof: true },
    { id: "full", label: "Pack complet", gps: true, sunroof: true },
];

/** Les numéros déjà pris côté serveur (B46). */
export const TAKEN_ORDER_NUMBERS: readonly string[] = ["CMD-1001", "CMD-1002"];

/** Les brouillons repris par leur numéro, avec leur client (B46). */
export const DRAFTS: Readonly<Record<string, Customer>> = {
    "CMD-2001": { email: "ada@example.com", phone: "+33612345678", contact: "Ada" },
    "CMD-2002": { email: "grace@example.com", phone: "+33698765432", contact: "Grace" },
};

export const REGIONS: Readonly<Record<string, readonly ListItem[]>> = {
    FR: [{ value: "idf", label: "Île-de-France" }, { value: "ara", label: "Auvergne-Rhône-Alpes" }],
    DE: [{ value: "by", label: "Bayern" }, { value: "be", label: "Berlin" }],
    ES: [{ value: "md", label: "Madrid" }],
};

export const TRIMS: Readonly<Record<string, readonly ListItem[]>> = {
    "aurora-city": [{ value: "base", label: "Base" }, { value: "comfort", label: "Comfort" }],
    "aurora-gt": [{ value: "sport", label: "Sport" }],
    "borea-van": [{ value: "cargo", label: "Cargo" }, { value: "crew", label: "Crew" }],
    "cometa-x": [{ value: "base", label: "Base" }],
    "cometa-xl": [{ value: "base", label: "Base" }, { value: "premium", label: "Premium" }],
    "cometa-xs": [{ value: "base", label: "Base" }],
};

export const VERSIONS: readonly VersionItem[] = [
    { value: "city-1.2", label: "1.2 essence", category: "citadine" },
    { value: "city-e", label: "électrique", category: "citadine" },
    { value: "suv-2.0", label: "2.0 diesel", category: "suv" },
    { value: "suv-hyb", label: "hybride", category: "suv" },
];
