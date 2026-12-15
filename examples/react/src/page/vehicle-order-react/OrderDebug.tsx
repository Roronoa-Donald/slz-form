import { apiCalls } from "@/api/vehicle-order";
import type { VehicleOrderHook } from "./useVehicleOrder";

function display(value: unknown): string {
    return value === undefined ? "—" : JSON.stringify(value);
}

/** L'inspecteur : il n'y a pas de snapshot, il recoupe trois états. */
export function OrderDebug({ order }: { order: VehicleOrderHook }) {
    const { values, context, mounted, verdicts, hidden, status, valid } = order;
    const contextRows = Object.entries(context).filter(([name]) => name !== "mode");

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

            <table className="debug__table">
                <tbody>
                    {contextRows.map(([name, value]) => (
                        <tr key={name} className="is-context">
                            <td>⚙ {name}</td>
                            <td><code>{display(value)}</code></td>
                            <td />
                            <td />
                        </tr>
                    ))}
                    {mounted.map((name) => (
                        <tr key={name} className={hidden(name) ? "is-unmounted" : ""}>
                            <td>{name}</td>
                            <td><code>{display(values[name])}</code></td>
                            <td><span className={`chip chip--${verdicts[name]?.verdict ?? "valid"}`}>{verdicts[name]?.verdict}</span></td>
                            <td className="debug__errors">{verdicts[name]?.message ?? ""}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
