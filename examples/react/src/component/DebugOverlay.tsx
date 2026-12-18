import { useLayoutEffect, useRef, useState } from "react";
import { debugDrawerBody } from "./debugDrawerBody";

/**
 * Le tiroir d'inspection, à droite, replié par défaut.
 *
 * Il vit dans la coquille, à côté des pages, avec son propre état : ouvrir ou
 * fermer ne re-rend que lui. Son corps est le nœud de `debugDrawerBody`, que
 * les pages remplissent par `DebugPortal`. Hors de la grille du formulaire,
 * pour ne jamais lui voler de largeur.
 */
export function DebugOverlay({ title }: { title: string }) {
    const [open, setOpen] = useState(false);
    const host = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        const body = debugDrawerBody();
        host.current?.appendChild(body);
        return () => {
            body.remove();
        };
    }, []);

    return (
        <>
            <button
                type="button"
                className={`overlay__toggle${open ? " is-open" : ""}`}
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
            >
                {open ? "✕" : "🛠"} <span>{open ? "Fermer" : "Debugger"}</span>
            </button>

            <aside ref={host} className={`overlay${open ? " is-open" : ""}`} aria-hidden={!open}>
                <header className="overlay__head">
                    <h2>{title}</h2>
                </header>
            </aside>
        </>
    );
}
