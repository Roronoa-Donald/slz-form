import type { ReactNode } from "react";

/** Un groupe de champs sous un titre. */
export function Section(props: { title: string; children: ReactNode }) {
    return (
        <section className="section">
            <h2>{props.title}</h2>
            {props.children}
        </section>
    );
}
