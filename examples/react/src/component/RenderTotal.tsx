import { useLayoutEffect, useRef } from "react";
import { onRenderTotal, renderTotal } from "./renderCounter";

/**
 * Le total des rendus de toutes les sous-vues de la page, depuis son ouverture.
 *
 * Écrit **directement dans le DOM** depuis le compteur, jamais par un état
 * React : afficher le total ne doit pas ajouter un rendu à ce qu'il mesure. Le
 * composant lui-même ne rend qu'une fois.
 */
export function RenderTotal() {
    const node = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        const show = (total: number) => {
            if (node.current !== null) {
                node.current.textContent = String(total);
            }
        };
        show(renderTotal());
        return onRenderTotal(show);
    }, []);

    return (
        <div className="render-total" title="rendus cumulés de toutes les sous-vues depuis l'ouverture de la page">
            <span className="chip chip--renders">↻ <span ref={node}>0</span> rendus</span>
        </div>
    );
}
