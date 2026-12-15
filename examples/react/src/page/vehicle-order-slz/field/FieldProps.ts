import type { IBehavior, IValidator, MetaOf, ValueOf } from "slz-form";
import type { VehicleOrderFields } from "@/form/vehicle-order";

/** Les champs dont la valeur est du type demandé — `<NumberField name="plate" />` ne compile pas. */
export type FieldsOfType<V> = {
    [K in keyof VehicleOrderFields]: ValueOf<VehicleOrderFields[K]> extends V ? K : never;
}[keyof VehicleOrderFields];

/**
 * Ce qu'un champ de la commande déclare, là où il est rendu : son nom, sa
 * valeur de départ, ses règles et ses réactions. Le composant passe tout à
 * `useField` ; règles et réactions sont lues à la création du champ.
 */
export interface FieldProps<K extends keyof VehicleOrderFields> {
    name: K;
    label: string;
    hint?: string;
    initialValue?: ValueOf<VehicleOrderFields[K]>;
    required?: boolean;
    validator?: IValidator<ValueOf<VehicleOrderFields[K]>> | readonly IValidator<ValueOf<VehicleOrderFields[K]>>[];
    /** Réactions, listes comprises : les options d'un select viennent toujours d'une réaction. */
    behaviors?: readonly IBehavior<ValueOf<VehicleOrderFields[K]>, MetaOf<VehicleOrderFields[K]>>[];
}
