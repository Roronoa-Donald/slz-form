/**
 * Mène au champ dans le formulaire : défilement jusqu'à lui et surbrillance
 * d'un instant. `false` si le champ n'est pas à l'écran (masqué, démonté,
 * ou sans composant comme `mode`). DOM seulement : ne connaît ni le moteur ni
 * le hook, l'inspecteur de chaque onglet l'appelle.
 */
export function spotField(name: string): boolean {
    const target = document.querySelector<HTMLElement>(`[data-field="${name}"]`);
    if (target === null) {
        return false;
    }
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.add("is-spotted");
    window.setTimeout(() => target.classList.remove("is-spotted"), 1600);
    return true;
}
