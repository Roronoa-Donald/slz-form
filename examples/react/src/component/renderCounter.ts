const counts = new Map<string, number>();
const listeners = new Set<(total: number) => void>();
let total = 0;
let scheduled = false;

/**
 * Demo instrument, deliberately outside React: it shows which components
 * actually re-render when a single field changes. A page resets the counters
 * when it opens, so every number reads "since the page opened".
 *
 * StrictMode renders twice, so read the counters relatively, not absolutely.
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

/** The sum of every counter since the last reset. */
export function renderTotal(): number {
    return total;
}

/**
 * Called with the total after a batch of renders, from a microtask: never
 * during a render, and never through React state, so listening costs no
 * render. Returns the unsubscribe.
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
