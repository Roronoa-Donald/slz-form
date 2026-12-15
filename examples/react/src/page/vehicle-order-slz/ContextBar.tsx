import { isChannel, isRole, type OrderMode } from "@/form/vehicle-order";
import { useField } from "./form";

/**
 * Le contexte d'application, piloté comme des champs : rôle, canal, toggles.
 * Chaque bascule est un `onChange` sur un champ que la vue ne rend pas comme
 * un input, et les `hideWhen` / `lockWhile` qui l'observent suivent en direct.
 */
export function ContextBar({ mode }: { mode: OrderMode }) {
    const role = useField({ name: "role" });
    const channel = useField({ name: "channel" });
    const autoNumbering = useField({ name: "autoNumbering" });
    const tradeInEnabled = useField({ name: "tradeInEnabled" });
    const delivered = useField({ name: "delivered" });

    return (
        <div className="context-bar">
            <label>
                Rôle
                <select value={role.value} onChange={(event) => {
                    if (isRole(event.target.value)) {
                        role.onChange(event.target.value);
                    }
                }}>
                    <option value="seller">Vendeur</option>
                    <option value="salesManager">Chef des ventes</option>
                    <option value="trainee">Stagiaire</option>
                </select>
            </label>
            <label>
                Canal
                <select value={channel.value} onChange={(event) => {
                    if (isChannel(event.target.value)) {
                        channel.onChange(event.target.value);
                    }
                }}>
                    <option value="dealer">Concession</option>
                    <option value="web">Web</option>
                </select>
            </label>
            <label>
                <input type="checkbox" checked={autoNumbering.value === true}
                    onChange={(event) => autoNumbering.onChange(event.target.checked)} />
                Numérotation auto
            </label>
            <label>
                <input type="checkbox" checked={tradeInEnabled.value === true}
                    onChange={(event) => tradeInEnabled.onChange(event.target.checked)} />
                Toggle « reprise »
            </label>
            {mode === "edit" && (
                <label>
                    <input type="checkbox" checked={delivered.value === true}
                        onChange={(event) => delivered.onChange(event.target.checked)} />
                    Commande livrée
                </label>
            )}
        </div>
    );
}
