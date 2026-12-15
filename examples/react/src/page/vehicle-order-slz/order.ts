import { FormController } from "slz-form";
import { hooksFor } from "slz-react-form";
import { configureApi, demoLatency } from "@/api/vehicle-order";
import { declareVehicleOrder, type OrderMode, type VehicleOrder, type VehicleOrderFields } from "@/form/vehicle-order";

/** La commande telle que la vue la voit : le formulaire déclaré, et ses hooks liés. */
export interface BoundOrder extends VehicleOrder {
    readonly mode: OrderMode;
    readonly hooks: ReturnType<typeof hooksFor<VehicleOrderFields>>;
}

configureApi({ latency: demoLatency });

/**
 * Création et édition sont **le même module** déclaré avec un contexte
 * différent. Un formulaire neuf par montage de la page et par changement de
 * mode : un `FormController` au niveau du module survivrait aux changements
 * d'onglet et remonterait avec ses valeurs, là où un état React repart de zéro.
 */
export function bindOrder(mode: OrderMode): BoundOrder {
    const form = new FormController<VehicleOrderFields>({ name: `vehicle-order-${mode}` });
    const order = declareVehicleOrder(form, { mode });
    return { ...order, mode, hooks: hooksFor(form) };
}
