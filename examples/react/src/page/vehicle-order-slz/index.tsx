import { useState } from "react";
import type { OrderMode } from "@/form/vehicle-order";
import { EditOrder } from "./EditOrder";
import { OrderForm } from "./OrderForm";

/**
 * Commande de véhicule, **slz-form** : le moteur décide.
 *
 * Le formulaire est instancié avec le module (`form.ts`) ; chaque champ se
 * déclare dans le composant qui le rend, avec ses règles et ses réactions en
 * props. La vue lit des flags. Création et édition ouvrent le même formulaire
 * dans un mode différent.
 */
export function VehicleOrderSlzPage() {
    const [mode, setMode] = useState<OrderMode>("create");

    return (
        <div className="oform">
            <div className="mode-switch" role="tablist">
                <button type="button" className={`tab${mode === "create" ? " is-active" : ""}`} onClick={() => setMode("create")}>
                    <span className="tab__label">Nouvelle commande</span>
                </button>
                <button type="button" className={`tab${mode === "edit" ? " is-active" : ""}`} onClick={() => setMode("edit")}>
                    <span className="tab__label">Modifier CMD-1001</span>
                </button>
            </div>

            {mode === "create" ? <OrderForm mode="create" /> : <EditOrder id="CMD-1001" />}
        </div>
    );
}
