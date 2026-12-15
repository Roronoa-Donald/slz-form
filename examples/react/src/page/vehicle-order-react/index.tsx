import { useState } from "react";
import type { OrderMode } from "@/form/vehicle-order/fields";
import { EditOrder } from "./EditOrder";
import { OrderForm } from "./OrderForm";

/**
 * Commande de véhicule, **React pur** : `useState` et des gestionnaires, sans
 * moteur. Même formulaire, même balisage, même API que l'onglet slz-form.
 * Toute la logique est dans `useVehicleOrder` ; les composants disposent les
 * champs et lisent des booléens.
 */
export function VehicleOrderReactPage() {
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
