import { useState } from "react";
import { Tabs, type TabDefinition } from "@/component/Tabs";
import { VehicleOrderSlzPage } from "./vehicle-order-slz";
import { VehicleOrderReactPage } from "./vehicle-order-react";
import "./layout.css";
import "@/component/outlined.css";

const TABS: readonly TabDefinition[] = [
    { id: "order", label: "Commande · slz-form", caption: "le moteur décide" },
    { id: "react", label: "Commande · React pur", caption: "useState, à la main" },
];

const TAB_IDS: readonly string[] = TABS.map((tab) => tab.id);

/**
 * Le même formulaire, le même balisage, la même API simulée — seule la gestion
 * d'état change d'un onglet à l'autre. `?tab=` choisit l'onglet : `order` ou `react`.
 */
export function Page() {
    const requested = new URLSearchParams(window.location.search).get("tab") ?? "";
    const [active, setActive] = useState<string>(TAB_IDS.includes(requested) ? requested : "order");

    return (
        <div className="page">
            <header className="page__head">
                <h1>Commande de véhicule — même formulaire, deux implémentations</h1>
                <Tabs tabs={TABS} active={active} onSelect={setActive} />
            </header>

            <main className="page__body">
                {active === "order" && <VehicleOrderSlzPage />}
                {active === "react" && <VehicleOrderReactPage />}
            </main>
        </div>
    );
}
