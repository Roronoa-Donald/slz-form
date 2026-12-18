import type { FieldNameOf, MetaOf, ValueOf } from "slz-form";
import { useFieldOn, type UseFieldParams, type UseFieldResult } from "slz-react-form";
import type { FormName, Forms } from "@/form/Forms";
import { formOf } from "./formOf";

/**
 * `useField` d'un formulaire désigné par son **nom** : le champ sait à quel
 * formulaire il appartient parce qu'on le lui dit, et c'est tout. Le nom du
 * formulaire est contraint à `Forms`, le nom du champ à la map de ce
 * formulaire ; la valeur et le meta en découlent.
 *
 * `V` peut être fixé par l'appelant : un composant de champ texte le pose à
 * `string`, après que `FieldsOfType` a garanti au niveau des props que le
 * champ nommé est bien de ce type.
 *
 * Un champ ne s'abonne qu'à son contrôleur : un autre champ qui change ne le
 * fait pas rendre, et une réaction qui rejoue sans rien modifier non plus.
 */
export function useFieldOf<
    F extends FormName,
    K extends FieldNameOf<Forms[F]>,
    V = ValueOf<Forms[F][K]>,
    M = MetaOf<Forms[F][K]>,
>(
    form: F,
    params: { name: K } & Omit<UseFieldParams<V, M>, "name">,
): UseFieldResult<V, M> {
    return useFieldOn<V, M>(formOf(form), params);
}
