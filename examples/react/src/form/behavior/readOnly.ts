import type { IBehavior } from "slz-form";

/** Champ dérivé, lisible mais jamais saisi (B15). */
export function readOnly(): IBehavior<never, never> {
    return { onMount: (ctx) => ctx.state.readOnly() };
}
