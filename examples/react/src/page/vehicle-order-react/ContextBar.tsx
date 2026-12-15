import { isChannel, isRole, type OrderMode } from "@/form/vehicle-order/fields";
import type { OrderContextState } from "./values";

/** Le contexte d'application : rôle, canal, toggles. Ici, un état du hook que la barre modifie. */
export function ContextBar(props: {
    mode: OrderMode;
    context: OrderContextState;
    setContext: (patch: Partial<OrderContextState>) => void;
}) {
    const { mode, context, setContext } = props;

    return (
        <div className="context-bar">
            <label>
                Rôle
                <select value={context.role} onChange={(event) => {
                    if (isRole(event.target.value)) {
                        setContext({ role: event.target.value });
                    }
                }}>
                    <option value="seller">Vendeur</option>
                    <option value="salesManager">Chef des ventes</option>
                    <option value="trainee">Stagiaire</option>
                </select>
            </label>
            <label>
                Canal
                <select value={context.channel} onChange={(event) => {
                    if (isChannel(event.target.value)) {
                        setContext({ channel: event.target.value });
                    }
                }}>
                    <option value="dealer">Concession</option>
                    <option value="web">Web</option>
                </select>
            </label>
            <label>
                <input type="checkbox" checked={context.autoNumbering}
                    onChange={(event) => setContext({ autoNumbering: event.target.checked })} />
                Numérotation auto
            </label>
            <label>
                <input type="checkbox" checked={context.tradeInEnabled}
                    onChange={(event) => setContext({ tradeInEnabled: event.target.checked })} />
                Toggle « reprise »
            </label>
            {mode === "edit" && (
                <label>
                    <input type="checkbox" checked={context.delivered}
                        onChange={(event) => setContext({ delivered: event.target.checked })} />
                    Commande livrée
                </label>
            )}
        </div>
    );
}
