import type { ReactNode } from "react";

/** Deux champs côte à côte. Si l'un est caché, l'autre prend la largeur. */
export function Row(props: { children: ReactNode }) {
    return <div className="row">{props.children}</div>;
}
