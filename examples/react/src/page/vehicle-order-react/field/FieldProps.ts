import type { FieldView } from "../useVehicleOrder";

/**
 * Ce qu'un champ de l'onglet React pur reçoit : une **vue** calculée par le
 * hook, au lieu de déclarer quoi que ce soit. Le hook sait tout ; le composant
 * affiche des booléens.
 */
export interface FieldProps<V> {
    mode: string;
    name: string;
    label: string;
    hint?: string;
    field: FieldView<V>;
}
