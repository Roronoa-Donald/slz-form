import type { OrderMode } from "@/form/vehicle-order/fields";
import type { FieldView } from "../useVehicleOrder";
import type { FieldName, Values } from "../values";

/** Les champs dont la valeur est du type demandé : `<NumberField name="plate" />` ne compile pas. */
export type FieldsOfType<V> = {
    [K in FieldName]: Values[K] extends V | undefined ? K : never;
}[FieldName];

/**
 * Ce qu'un champ de l'onglet React pur reçoit : une **vue** calculée par le
 * hook, au lieu de déclarer quoi que ce soit. Le hook sait tout ; le composant
 * affiche des booléens. La vue porte le nom du champ : une vue d'un autre
 * champ ne compile pas.
 */
export interface FieldProps<K extends FieldName> {
    mode: OrderMode;
    name: K;
    label: string;
    hint?: string;
    field: FieldView<K>;
}
