/** `AB123CD` → `AB-123-CD` pour une plaque française, inchangé sinon : la forme affichée (B60, B67). */
export function formatPlate(compact: string): string {
    const match = /^([A-Z]{2})(\d{3})([A-Z]{2})$/.exec(compact);
    return match ? `${match[1]}-${match[2]}-${match[3]}` : compact;
}
