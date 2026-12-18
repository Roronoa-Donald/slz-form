import { useEffect, useState } from "react";
import { getOrder, SAMPLE_ORDERS } from "@/api";
import { DebugOverlay } from "@/component/DebugOverlay";
import { Tabs, type TabDefinition } from "@/component/Tabs";
import type { VehicleOrderRecord } from "@/form/record";
import { WithoutSlzPage } from "./without-slz";
import { WithSlzPage } from "./with-slz";
import "./layout.css";
import "@/component/outlined.css";

const TABS: readonly TabDefinition[] = [
    { id: "with-slz", label: "Commande · slz-form", caption: "le moteur décide" },
    { id: "without-slz", label: "Commande · React pur", caption: "useState, à la main" },
];

const TAB_IDS: readonly string[] = TABS.map((tab) => tab.id);

/** L'id qui n'ouvre rien : une commande neuve. */
const NEW_ORDER = "create";

/** Ce que la coquille sait de la commande demandée, avant de monter une page. */
type Loaded = VehicleOrderRecord | "loading" | "missing" | undefined;

/**
 * Le même formulaire, le même balisage, la même API simulée — seule la gestion
 * d'état change d'un onglet à l'autre. `?tab=` choisit l'onglet (`with-slz` ou
 * `without-slz`), `?id=` la commande ; l'URL suit chaque changement.
 *
 * Une page est une fonction de l'id : `create`, ou l'id d'une commande. Pour un
 * id, la coquille charge l'enregistrement et ne monte la page qu'avec lui, déjà
 * rempli (B4) ; changer d'id remonte la page. Les deux implémentations reçoivent
 * exactement la même chose.
 */
export function Page() {
    const params = new URLSearchParams(window.location.search);
    const requestedTab = params.get("tab") ?? "";
    const [active, setActive] = useState<string>(TAB_IDS.includes(requestedTab) ? requestedTab : "with-slz");
    const [id, setId] = useState<string>(params.get("id") ?? NEW_ORDER);
    const [record, setRecord] = useState<Loaded>(() => (id === NEW_ORDER ? undefined : "loading"));

    useEffect(() => {
        if (id === NEW_ORDER) {
            return;
        }
        let live = true;
        void getOrder(id).then((loaded) => {
            if (live) {
                setRecord(loaded ?? "missing");
            }
        });
        return () => {
            live = false;
        };
    }, [id]);

    // L'URL dit toujours où on est : `?tab=` et `?id=` se partagent et se rechargent.
    useEffect(() => {
        const url = new URL(window.location.href);
        url.searchParams.set("tab", active);
        if (id === NEW_ORDER) {
            url.searchParams.delete("id");
        } else {
            url.searchParams.set("id", id);
        }
        window.history.replaceState(null, "", url);
    }, [active, id]);

    const select = (next: string) => {
        // Recliquer la commande ouverte : rien à recharger. Sans ce garde, `record`
        // repassait à « loading » sans que l'effet, lié à `id`, ne rejoue.
        if (next === id) {
            return;
        }
        setId(next);
        setRecord(next === NEW_ORDER ? undefined : "loading");
    };

    return (
        <div className="page">
            <header className="page__head">
                <h1>Commande de véhicule — même formulaire, deux implémentations</h1>
                <Tabs tabs={TABS} active={active} onSelect={setActive} />
                <div className="mode-switch" role="tablist">
                    <button type="button" className={`tab${id === NEW_ORDER ? " is-active" : ""}`} onClick={() => select(NEW_ORDER)}>
                        <span className="tab__label">Nouvelle commande</span>
                    </button>
                    {SAMPLE_ORDERS.map((order) => (
                        <button key={order.id} type="button" className={`tab${id === order.id ? " is-active" : ""}`} onClick={() => select(order.id)}>
                            <span className="tab__label">{`Modifier ${order.id}`}</span>
                        </button>
                    ))}
                </div>
            </header>

            <main className="page__body">
                {record === "loading" ? (
                    <p className="loader">Chargement de la commande {id}…</p>
                ) : record === "missing" ? (
                    <p className="loader">La commande {id} n'existe pas.</p>
                ) : active === "with-slz" ? (
                    <WithSlzPage key={id} id={id} record={record} />
                ) : (
                    <WithoutSlzPage key={id} id={id} record={record} />
                )}
            </main>

            <DebugOverlay title="État du formulaire" />
        </div>
    );
}
