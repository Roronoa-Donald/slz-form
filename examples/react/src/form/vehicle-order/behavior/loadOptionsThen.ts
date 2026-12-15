import type { BehaviorContext, BehaviorState, FieldOption, IBehavior, OptionValue } from "slz-form";

/**
 * `loadOptions`, plus une décision **une fois la liste connue** : choisir une
 * valeur par défaut (B32), verrouiller un select à option unique (B27), fixer
 * la devise seulement si le champ est vide (B33).
 *
 * Écrit à la main parce que `loadOptions` n'offre pas de crochet « après
 * chargement ». Le jeton de course et le
 * signal sont repris tels quels : une réponse périmée ne publie rien.
 */
export function loadOptionsThen<T, M>(params: {
    watch?: readonly string[];
    fetch: (ctx: BehaviorContext<T, M>) => Promise<readonly FieldOption<OptionValue<T>, M>[]>;
    then: (ctx: BehaviorContext<T, M>, options: readonly FieldOption<OptionValue<T>, M>[]) => BehaviorState;
    /** Appelé quand `fetch` échoue, la liste vidée ; sans lui, l'échec est silencieux comme dans `loadOptions`. */
    onError?: (error: unknown, ctx: BehaviorContext<T, M>) => void;
}): IBehavior<T, M> {
    const runs = new Map<string, number>();
    const keyOf = (ctx: BehaviorContext<T, M>): string => `${ctx.form.name}\u0000${ctx.name}`;

    const load = async (ctx: BehaviorContext<T, M>): Promise<BehaviorState> => {
        const key = keyOf(ctx);
        const run = (runs.get(key) ?? 0) + 1;
        runs.set(key, run);
        ctx.push(ctx.state.loading().lock());

        const fresh = (): boolean => !ctx.signal.aborted && runs.get(key) === run;
        try {
            const options = await params.fetch(ctx);
            if (!fresh()) {
                return ctx.state;
            }
            ctx.setOptions(options);
            return params.then(ctx, options).idle();
        } catch (error) {
            if (!fresh()) {
                return ctx.state;
            }
            ctx.setOptions([]);
            params.onError?.(error, ctx);
            return ctx.state.idle().unlock();
        }
    };

    return {
        watch: params.watch ?? [],
        onMount: load,
        onDependencyChanged: (ctx) => {
            ctx.clear();
            return load(ctx);
        },
        onUnmount: (ctx) => {
            runs.delete(keyOf(ctx));
        },
    };
}
