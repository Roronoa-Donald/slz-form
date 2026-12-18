import { useState, type ReactNode } from "react";

export interface DebugTab {
    readonly id: string;
    readonly label: string;
    readonly content: ReactNode;
}

/** Les sous-onglets de l'inspecteur : un seul contenu rendu à la fois. */
export function DebugTabs({ tabs }: { tabs: readonly DebugTab[] }) {
    const [active, setActive] = useState(tabs[0]?.id ?? "");
    const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

    return (
        <>
            <div className="debug__tabs" role="tablist">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={tab.id === active}
                        className={`debug__tab${tab.id === active ? " is-active" : ""}`}
                        onClick={() => setActive(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            {current?.content}
        </>
    );
}
