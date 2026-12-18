import { apiCalls } from "@/api";
import { DebugLegend } from "@/component/DebugLegend";
import { DebugObject } from "@/component/DebugObject";
import { DebugTabs } from "@/component/DebugTabs";
import { FlagIcons } from "@/component/FlagIcons";
import { spotField } from "@/component/spotField";
import type { VehicleOrderHook } from "./useVehicleOrder";
import type { FieldName } from "./values";

function display(value: unknown): string {
    return value === undefined ? "—" : JSON.stringify(value);
}

/** L'inspecteur : il n'y a pas de snapshot, il recoupe trois états. */
export function OrderDebug({ order }: { order: VehicleOrderHook }) {
    const { mode, values, context, mounted, verdicts, hidden, status, valid, field } = order;
    /** Les états d'un champ, dans le vocabulaire de l'autre onglet, pour les mêmes icônes. */
    const flagsOf = (name: FieldName): string[] => {
        const view = field(name);
        return [
            ...(view.hidden ? ["invisible"] : []),
            ...(view.locked ? ["locked"] : []),
            ...(view.readonly ? ["readonly"] : []),
            ...(view.loading ? ["loading"] : []),
            ...(view.required ? ["required"] : []),
        ];
    };
    const contextRows = Object.entries(context).filter(([name]) => name !== "mode");
    /** Pas de snapshot en face : l'objet est recomposé depuis les morceaux d'état du hook. */
    const object = { mode, status, valid, context, values, mounted, verdicts };

    return (
        <>
            <div className="debug__status">
                <span className="chip">{status}</span>
                <span className={`chip chip--${valid ? "valid" : "error"}`}>{valid ? "valide" : "incomplet"}</span>
                <span className="chip">{mounted.length} champs</span>
                <span className="chip" data-testid="api-calls">
                    API : {apiCalls("checkOrderNumber")} n° · {apiCalls("searchDealers")} annuaire · {apiCalls("listAdvisors")} conseillers
                </span>
            </div>

            <DebugTabs tabs={[
                { id: "fields", label: "Champs", content: (
                    <table className="debug__table">
                        <thead>
                            <tr>
                                <th>champ</th>
                                <th>états</th>
                                <th>valeur</th>
                                <th>validité</th>
                                <th>message</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contextRows.map(([name, value]) => (
                                <tr key={name} className="is-context is-link" title="Aller au champ" onClick={() => spotField(name)}>
                                    <td><span className="debug__icon" data-tip="champ de contexte" aria-label="champ de contexte">⚙</span> {name}</td>
                                    <td />
                                    <td><code>{display(value)}</code></td>
                                    <td />
                                    <td />
                                </tr>
                            ))}
                            {mounted.map((name) => (
                                <tr key={name} className={`${hidden(name) ? "is-unmounted" : ""} is-link`} title="Aller au champ" onClick={() => spotField(name)}>
                                    <td>{name}</td>
                                    <td><FlagIcons flags={flagsOf(name)} /></td>
                                    <td><code>{display(values[name])}</code></td>
                                    {hidden(name) ? (
                                        <>
                                            <td><span className="chip chip--invisible">masqué</span></td>
                                            <td className="debug__errors debug__errors--muted">hors validité</td>
                                        </>
                                    ) : (
                                        <>
                                            <td><span className={`chip chip--${verdicts[name]?.verdict ?? "valid"}`}>{verdicts[name]?.verdict}</span></td>
                                            <td className="debug__errors">{verdicts[name]?.message ?? ""}</td>
                                        </>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) },
                { id: "object", label: "Objet", content: <DebugObject value={object} /> },
            ]} />

            <DebugLegend />
        </>
    );
}
