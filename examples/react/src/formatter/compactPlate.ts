/** `AB-123-CD` ou `ab 123 cd` → `AB123CD` : la forme stockée (B60). */
export function compactPlate(input: string): string {
    return input.replace(/[\s-]/g, "").toUpperCase();
}
