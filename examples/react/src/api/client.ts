import type { ApiOperation } from "./ApiOperation";

/**
 * Le client de l'API simulée. Tout passe par `call` : latence réglable, panne
 * injectable, compteur d'appels. Les pages le configurent avec des latences
 * réalistes, les tests avec ce dont chaque scénario a besoin.
 */

export interface ApiOptions {
    /** Latence d'un appel, en ms. Par défaut, aucune. */
    readonly latency?: (operation: ApiOperation, argument: string) => number;
    /** Fait échouer un appel : renvoyer une erreur, ou `true` pour une erreur générique. */
    readonly fail?: (operation: ApiOperation, argument: string) => Error | boolean;
}

interface ApiState {
    options: ApiOptions;
    readonly counters: Map<ApiOperation, number>;
}

let state: ApiState = { options: {}, counters: new Map() };
const resets: Array<() => void> = [];
const inflight = new Set<Promise<unknown>>();

/** Complète la configuration en cours : une latence, une panne. */
export function configureApi(options: ApiOptions): void {
    state.options = { ...state.options, ...options };
}

/** Nombre d'appels d'une opération — ce qui rend un debounce mesurable. */
export function apiCalls(operation: ApiOperation): number {
    return state.counters.get(operation) ?? 0;
}

/** Remet le client à zéro : configuration, compteurs, et l'état de chaque opération. */
export function resetApi(): void {
    state = { options: {}, counters: new Map() };
    for (const reset of resets) {
        reset();
    }
}

/** Une opération qui garde un état (cache, séquence) l'efface ici sur `resetApi`. */
export function onReset(reset: () => void): void {
    resets.push(reset);
}

/** Se résout quand plus aucun appel n'est en vol : ce qu'un test attend au lieu d'un délai. */
export async function apiIdle(): Promise<void> {
    while (inflight.size > 0) {
        await Promise.allSettled([...inflight]);
    }
}

/** Un appel au serveur : compté, retardé, puis calculé ou échoué. */
export function call<R>(operation: ApiOperation, argument: string, compute: () => R): Promise<R> {
    const pending = perform(operation, argument, compute);
    inflight.add(pending);
    void pending.finally(() => inflight.delete(pending)).catch(() => undefined);
    return pending;
}

async function perform<R>(operation: ApiOperation, argument: string, compute: () => R): Promise<R> {
    const current = state;
    current.counters.set(operation, (current.counters.get(operation) ?? 0) + 1);
    const latency = current.options.latency?.(operation, argument) ?? 0;
    if (latency > 0) {
        await new Promise((resolve) => setTimeout(resolve, latency));
    }
    const failure = current.options.fail?.(operation, argument);
    if (failure) {
        throw failure === true ? new Error(`[api] ${operation} failed`) : failure;
    }
    return compute();
}
