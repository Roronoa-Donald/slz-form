import type { OrderMode } from "@/form/fields";
import type { FieldView } from "../useVehicleOrder";
import type { Viewable, ViewName } from "../values";

/** Les deux valeurs de contexte que rien ne saisit : elles n'ont pas de composant. */
type HiddenName = "mode" | "orderId";

/** Les champs dont la valeur est du type demandé : `<NumberField name="plate" />` ou `<TextField name="mode" />` ne compilent pas. */
export type FieldsOfType<V> = {
    [K in Exclude<ViewName, HiddenName>]: Viewable[K] extends V | undefined ? K : never;
}[Exclude<ViewName, HiddenName>];

/**
 * Ce qu'un champ de l'onglet React pur reçoit : une **vue** calculée par le
 * hook, au lieu de déclarer quoi que ce soit. Le hook sait tout ; le composant
 * affiche des booléens. La vue porte le nom du champ : une vue d'un autre
 * champ ne compile pas.
 */
export interface FieldProps<K extends ViewName> {
    mode: OrderMode;
    name: K;
    label: string;
    hint?: string;
    field: FieldView<K>;
}
