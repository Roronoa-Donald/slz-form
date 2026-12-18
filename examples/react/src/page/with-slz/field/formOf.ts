import type { FormController } from "slz-form";
import type { FormName, Forms } from "@/form/Forms";
import { register } from "@/form/register";

/**
 * Le formulaire d'un nom, **typé par sa map**.
 *
 * C'est le pont entre le registre et `Forms` : le registre tient tous les
 * formulaires de l'application sans connaître leurs champs, donc il rend un
 * `FormController<any>`. `Forms[F]` est la map que ce nom désigne, déclarée
 * une fois dans `@/form/Forms` et enregistrée sous le même nom dans
 * `@/form/register`. Le cast ne fait que réunir les deux. Seul endroit où un
 * `as` touche un formulaire dans l'exemple.
 */
export function formOf<F extends FormName>(name: F): FormController<Forms[F]> {
    return register.require(name) as FormController<Forms[F]>;
}
