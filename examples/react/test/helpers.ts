export const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Attend qu'une condition devienne vraie, au lieu de parier sur un délai fixe :
 * un test asynchrone observe un état, pas une horloge.
 */
export async function until(
    condition: () => boolean,
    { timeout = 2000, step = 5 }: { timeout?: number; step?: number } = {},
): Promise<void> {
    const deadline = Date.now() + timeout;
    while (!condition()) {
        if (Date.now() > deadline) {
            throw new Error("[test] condition jamais satisfaite dans le temps imparti");
        }
        await wait(step);
    }
}
