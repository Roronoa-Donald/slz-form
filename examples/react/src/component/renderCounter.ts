const counts = new Map<string, number>();
const listeners = new Set<(total: number) => void>();
let total = 0;
let scheduled = false;

/**
 * Instrument de démo, volontairement hors de React : il montre quels composants
 * rendent vraiment quand un seul champ change. Une page remet les compteurs à
 * zéro à l'ouverture, chaque nombre se lit donc « depuis l'ouverture ».
 *
 * StrictMode rend deux fois : lire les compteurs en relatif, pas en absolu.
 */
export function countRender(key: string): number {
    const next = (counts.get(key) ?? 0) + 1;
    counts.set(key, next);
    total += 1;
    notify();
    return next;
}

export function resetRenderCounts(): void {
    counts.clear();
    total = 0;
    notify();
}

/** La somme de tous les compteurs depuis la dernière remise à zéro. */
export function renderTotal(): number {
    return total;
}

/**
 * Appelé avec le total après une salve de rendus, depuis une microtâche : jamais
 * pendant un rendu, jamais par un état React, donc écouter ne coûte aucun
 * rendu. Rend la désinscription.
 */
export function onRenderTotal(listener: (total: number) => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function notify(): void {
    if (scheduled || listeners.size === 0) {
        return;
    }
    scheduled = true;
    queueMicrotask(() => {
        scheduled = false;
        for (const listener of listeners) {
            listener(total);
        }
    });
}
