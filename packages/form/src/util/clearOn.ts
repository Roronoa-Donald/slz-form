import type { BehaviorContext, IBehavior } from "../behavior";

/**
 * Vide le champ quand l'un des champs observés **passe d'une valeur à une
 * autre** : un code postal n'a plus de sens quand le pays de livraison change.
 *
 * Deux transitions ne comptent pas, parce qu'elles ne sont pas un changement
 * de contexte :
 *
 * - **de vide à une valeur** — un préremplissage qui arrive. Un enregistrement
 *   chargé en deux temps, le code postal avant le pays, ne doit pas effacer ce
 *   qu'il vient de poser ;
 * - **d'une valeur à vide** — un `reset()` qui remet le champ observé à zéro,
 *   ou l'utilisateur qui l'efface. Le champ garde ce qu'il a.
 *
 * `ctx.clear()` et non `setValue(undefined)` : le champ repart non touché,
 * sinon un champ obligatoire afficherait « requis » pour un effacement que
 * l'utilisateur n'a pas fait. Son verdict, lui, reste ce qu'il est : vide et
 * obligatoire, le formulaire ne part toujours pas.
 *
 * Limite connue (#89) : `form.reset()` remet les champs à zéro un par un. Si
 * le champ observé est déclaré après celui-ci et que sa valeur initiale
 * diffère de sa valeur courante, sa remise à zéro passe d'une valeur à une
 * autre, et ce champ est vidé après avoir retrouvé la sienne.
 */
export function clearOn<T = string>(watch: readonly string[]): IBehavior<T> {
    /** La dernière valeur vue de chaque champ observé, par champ porteur — le behavior peut servir plusieurs formulaires. */
    const seen = new Map<string, Map<string, unknown>>();
    const keyOf = (ctx: BehaviorContext<T>): string => `${ctx.form.name}\u0000${ctx.name}`;
    const isBlank = (value: unknown): boolean => value === undefined || value === null || value === "";

    return {
        watch,
        onMount: (ctx) => {
            const values = new Map<string, unknown>();
            for (const name of watch) {
                values.set(name, ctx.watched(name)?.value);
            }
            seen.set(keyOf(ctx), values);
        },
        onDependencyChanged: (ctx, dependency) => {
            const values = seen.get(keyOf(ctx));
            const previous = values?.get(dependency.name);
            values?.set(dependency.name, dependency.value);
            if (!isBlank(previous) && !isBlank(dependency.value) && previous !== dependency.value) {
                ctx.clear();
            }
        },
        onUnmount: (ctx) => {
            seen.delete(keyOf(ctx));
        },
    };
}
