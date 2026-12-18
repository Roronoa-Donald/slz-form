let body: HTMLDivElement | null = null;

/**
 * Le corps du tiroir d'inspection : **un nœud DOM créé une fois**, hors de
 * React. Le tiroir l'accroche dans son `<aside>` au montage ; chaque page y
 * envoie son inspecteur par un portail. Le tiroir ne dépend donc d'aucune page,
 * et ouvrir ou fermer ne re-rend que lui.
 */
export function debugDrawerBody(): HTMLDivElement {
    if (body === null) {
        body = document.createElement("div");
        body.className = "overlay__body";
    }
    return body;
}
