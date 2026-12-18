import type { IBehavior } from "../behavior";

/**
 * Vide le champ quand l'un des champs observés change : un code postal n'a
 * plus de sens quand le pays de livraison change.
 *
 * `ctx.clear()` et non `setValue(undefined)` : le champ repart non touché,
 * sinon un champ obligatoire afficherait « requis » pour un effacement que
 * l'utilisateur n'a pas fait. Son verdict, lui, reste ce qu'il est : vide et
 * obligatoire, le formulaire ne part toujours pas.
 */
export function clearOn<T = string>(watch: readonly string[]): IBehavior<T> {
    return {
        watch,
        onDependencyChanged: (ctx) => {
            ctx.clear();
        },
    };
}
