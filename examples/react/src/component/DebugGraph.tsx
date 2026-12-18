import { spotField } from "./spotField";

export interface DependencyEdge {
    readonly name: string;
    /** Les champs que celui-ci observe : il rejoue quand l'un d'eux change. */
    readonly watches: readonly string[];
}

function NameLink({ name }: { name: string }) {
    return (
        <button type="button" className="debug__name" title="Aller au champ" onClick={() => spotField(name)}>
            {name}
        </button>
    );
}

function Names({ names }: { names: readonly string[] }) {
    return (
        <span className="debug__names">
            {names.map((name) => <NameLink key={name} name={name} />)}
        </span>
    );
}

/**
 * Le graphe des dépendances en liste : pour chaque champ relié, ce qu'il
 * observe et ce qu'il fait réagir. Les champs sans lien sont regroupés en bas.
 */
export function DebugGraph({ edges }: { edges: readonly DependencyEdge[] }) {
    const observersOf = (name: string): readonly string[] =>
        edges.filter((edge) => edge.watches.includes(name)).map((edge) => edge.name);
    const linked = edges
        .map((edge) => ({ name: edge.name, watches: edge.watches, observers: observersOf(edge.name) }))
        .filter((edge) => edge.watches.length > 0 || edge.observers.length > 0);
    const alone = edges.filter((edge) => !linked.some((link) => link.name === edge.name)).map((edge) => edge.name);

    return (
        <>
            <table className="debug__table debug__graph">
                <thead>
                    <tr>
                        <th>champ</th>
                        <th>réagit à</th>
                        <th>fait réagir</th>
                    </tr>
                </thead>
                <tbody>
                    {linked.map((edge) => (
                        <tr key={edge.name}>
                            <td><NameLink name={edge.name} /></td>
                            <td>{edge.watches.length > 0 ? <Names names={edge.watches} /> : <span className="debug__none">—</span>}</td>
                            <td>{edge.observers.length > 0 ? <Names names={edge.observers} /> : <span className="debug__none">—</span>}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {alone.length > 0 && (
                <p className="debug__alone">
                    <span className="debug__none">Sans lien : </span>
                    <Names names={alone} />
                </p>
            )}
        </>
    );
}
