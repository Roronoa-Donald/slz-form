import type { ReactNode } from "react";

/** Une section masquée par un booléen que la page calcule : la vue refait la règle (B8, à la main). */
export function Section(props: { title: string; hidden?: boolean; children: ReactNode }) {
    return (
        <section className="section" hidden={props.hidden === true}>
            <h2>{props.title}</h2>
            {props.children}
        </section>
    );
}
