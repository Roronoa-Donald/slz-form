import { useEffect, useState } from "react";
import { getOrder } from "@/api/vehicle-order";
import type { VehicleOrderRecord } from "@/form/vehicle-order/record";
import { OrderForm } from "./OrderForm";

/**
 * L'édition : l'enregistrement est chargé **avant** que le formulaire existe à
 * l'écran. Un loader en attendant, puis le formulaire monte déjà rempli (B4).
 */
export function EditOrder({ id }: { id: string }) {
    const [record, setRecord] = useState<VehicleOrderRecord | "missing" | null>(null);

    useEffect(() => {
        let current = true;
        void getOrder(id).then((loaded) => {
            if (current) {
                setRecord(loaded ?? "missing");
            }
        });
        return () => {
            current = false;
        };
    }, [id]);

    if (record === null) {
        return <p className="loader">Chargement de la commande {id}…</p>;
    }
    if (record === "missing") {
        return <p className="loader">La commande {id} n'existe pas.</p>;
    }
    return <OrderForm mode="edit" record={record} />;
}
