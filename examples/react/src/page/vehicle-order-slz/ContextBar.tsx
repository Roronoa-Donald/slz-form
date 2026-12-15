import { isChannel, isRole } from "@/form/vehicle-order";
import { useOrder } from "./OrderContext";

/**
 * Le contexte d'application, piloté comme des champs : rôle, canal, toggles.
 * Chaque bascule est un `change()` sur un champ que la vue ne rend pas — et
 * les `hideWhen` / `lockWhile` qui l'observent suivent en direct.
 */
export function ContextBar() {
    const { form, hooks } = useOrder();
    const role = hooks.useField({ name: "role" });
    const channel = hooks.useField({ name: "channel" });
    const autoNumbering = hooks.useField({ name: "autoNumbering" });
    const tradeInEnabled = hooks.useField({ name: "tradeInEnabled" });
    const delivered = hooks.useField({ name: "delivered" });

    return (
        <div className="context-bar">
            <label>
                Rôle
                <select value={role.value} onChange={(event) => {
                    if (isRole(event.target.value)) {
                        form.get("role")?.change(event.target.value);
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
                        form.get("channel")?.change(event.target.value);
                    }
                }}>
                    <option value="dealer">Concession</option>
                    <option value="web">Web</option>
                </select>
            </label>
            <label>
                <input type="checkbox" checked={autoNumbering.value === true}
                    onChange={(event) => form.get("autoNumbering")?.change(event.target.checked)} />
                Numérotation auto
            </label>
            <label>
                <input type="checkbox" checked={tradeInEnabled.value === true}
                    onChange={(event) => form.get("tradeInEnabled")?.change(event.target.checked)} />
                Toggle « reprise »
            </label>
            {form.get("mode")?.snapshot.value === "edit" && (
                <label>
                    <input type="checkbox" checked={delivered.value === true}
                        onChange={(event) => form.get("delivered")?.change(event.target.checked)} />
                    Commande livrée
                </label>
            )}
        </div>
    );
}
