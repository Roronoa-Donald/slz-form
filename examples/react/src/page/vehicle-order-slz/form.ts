import { ExternalValidator, FormController } from "slz-form";
import { hooksFor } from "slz-react-form";
import {
    DEFAULT_CONTEXT,
    loadVehicleOrderRecord,
    type OrderMode,
    type VehicleOrderFields,
    type VehicleOrderRecord,
} from "@/form/vehicle-order";

/**
 * **Le** formulaire de la commande, instancié avec le module. Les champs se
 * déclarent dans les composants qui les rendent, par `useField` ; création et
 * édition sont le même formulaire ouvert dans un mode différent.
 */
export const form = new FormController<VehicleOrderFields>({ name: "vehicle-order" });

export const { useField, useForm } = hooksFor(form);

// Le contexte d'application : des champs que la vue ne rend pas comme des
// inputs, déclarés avec le formulaire pour exister avant tous les autres.
const mode = form.field("mode", { initialValue: DEFAULT_CONTEXT.mode });
form.field("channel", { initialValue: DEFAULT_CONTEXT.channel });
form.field("role", { initialValue: DEFAULT_CONTEXT.role });
form.field("autoNumbering", { initialValue: DEFAULT_CONTEXT.autoNumbering });
form.field("tradeInEnabled", { initialValue: DEFAULT_CONTEXT.tradeInEnabled });
form.field("delivered", { initialValue: DEFAULT_CONTEXT.delivered });
form.field("orderId", { initialValue: DEFAULT_CONTEXT.orderId });

/**
 * Les constats que le serveur renvoie à l'envoi (un 422), rattachés au champ
 * qu'ils concernent au lieu d'un toast (B69). Une instance par champ.
 */
export const server = {
    orderNumber: new ExternalValidator<string>(),
    plate: new ExternalValidator<string>(),
};

/**
 * Ouvre le formulaire dans un mode : tout repart des valeurs initiales, puis
 * l'enregistrement est posé s'il y en a un, champ par champ et `pristine` (B2).
 * Appelé avant le montage des champs : leurs behaviors rejouent sur des
 * valeurs déjà là (B4).
 */
export function openOrder(next: OrderMode, record?: VehicleOrderRecord): void {
    form.reset();
    mode.reset(next);
    if (record !== undefined) {
        loadVehicleOrderRecord(form, record);
    }
}
