import type { IBehavior, IValidator, MetaOf, ValueOf } from "slz-form";
import type { ContextName, VehicleOrderFields } from "@/form/vehicle-order";

/** Les champs rendus dont la valeur est du type demandé — `<NumberField name="plate" />` ou `<TextField name="role" />` ne compilent pas. */
export type FieldsOfType<V> = {
    [K in Exclude<keyof VehicleOrderFields, ContextName>]: ValueOf<VehicleOrderFields[K]> extends V ? K : never;
}[Exclude<keyof VehicleOrderFields, ContextName>];

/**
 * Ce qu'un champ de la commande déclare, là où il est rendu : son nom, ses
 * règles et ses réactions. Le composant passe tout à `useField` ; règles et
 * réactions sont lues à la création du champ. Pas de valeur initiale : les
 * valeurs viennent de l'ouverture du formulaire (`openOrder`), jamais de la vue.
 */
export interface FieldProps<K extends keyof VehicleOrderFields> {
    name: K;
    label: string;
    hint?: string;
    required?: boolean;
    validator?: IValidator<ValueOf<VehicleOrderFields[K]>> | readonly IValidator<ValueOf<VehicleOrderFields[K]>>[];
    /** Réactions, listes comprises : les options d'un select viennent toujours d'une réaction. */
    behaviors?: readonly IBehavior<ValueOf<VehicleOrderFields[K]>, MetaOf<VehicleOrderFields[K]>>[];
}
