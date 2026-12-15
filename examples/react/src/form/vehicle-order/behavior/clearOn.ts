import { dependsOn, type IBehavior } from "slz-form";

/**
 * Vide le champ quand l'un des champs observés change (B29) : un code postal
 * n'a plus de sens quand le pays de livraison change.
 *
 * `clear` et non `setValue(undefined)` : le champ repart non touché, sinon un
 * champ obligatoire afficherait « requis » pour un effacement que
 * l'utilisateur n'a pas fait.
 */
export function clearOn(watch: readonly string[]): IBehavior<never, never> {
    return dependsOn<never>(watch, (ctx) => {
        ctx.clear();
    });
}
