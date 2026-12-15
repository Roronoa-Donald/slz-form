import type { ListItem } from "../ListItem";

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
