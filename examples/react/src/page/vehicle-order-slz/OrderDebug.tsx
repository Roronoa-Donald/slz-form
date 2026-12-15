import { apiCalls } from "@/api/vehicle-order";
import { CONTEXT_NAMES } from "@/form/vehicle-order";
import { useOrder } from "./OrderContext";

function display(value: unknown): string {
    return value === undefined ? "—" : JSON.stringify(value);
}

/** L'inspecteur lit un seul objet : `form.snapshot`. */
export function OrderDebug() {
    const { hooks } = useOrder();
    const { snapshot } = hooks.useForm();
    const context = (CONTEXT_NAMES as readonly string[]);

    return (
        <>
            <div className="debug__status">
                <span className="chip">{snapshot.status}</span>
                <span className={`chip chip--${snapshot.hasFlag("valid") ? "valid" : "error"}`}>
                    {snapshot.hasFlag("valid") ? "valide" : "incomplet"}
                </span>
                <span className="chip">{snapshot.fields.length} champs</span>
                <span className="chip" data-testid="api-calls">
                    API : {apiCalls("checkOrderNumber")} n° · {apiCalls("searchDealers")} annuaire · {apiCalls("listAdvisors")} conseillers
                </span>
            </div>

            <table className="debug__table">
                <tbody>
                    {snapshot.fields.map((field) => (
                        <tr key={field.name} className={context.includes(field.name) ? "is-context" : field.ui.hasFlag("mounted") ? "" : "is-unmounted"}>
                            <td>{context.includes(field.name) ? `⚙ ${field.name}` : field.name}</td>
                            <td><code>{display(field.value)}</code></td>
                            <td><span className={`chip chip--${field.ui.validity}`}>{field.ui.validity}</span></td>
                            <td className="debug__errors">{field.errors[0] ?? ""}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
