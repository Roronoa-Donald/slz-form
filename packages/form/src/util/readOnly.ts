import type { IBehavior } from "../behavior";

/**
 * Champ dérivé : lisible, jamais saisi. Émet `readonly` au montage, et rien
 * d'autre — la valeur vient d'un autre behavior, ou du préremplissage.
 *
 * `readonly` et non `locked` : la vue le montre lisible et sélectionnable,
 * pas grisé. Voir « `locked` et `readonly` sont des flags d'affichage ».
 */
export function readOnly<T = string>(): IBehavior<T> {
    return { onMount: (ctx) => ctx.state.readOnly() };
}
