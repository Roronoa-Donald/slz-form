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
// `mode` n'a pas de valeur initiale : `openOrder` le pose. Ainsi `form.reset()`,
// qui remet chaque champ à sa valeur initiale dans l'ordre de déclaration, ne
// repasse jamais par « création » le temps que les autres champs rejouent.
export const orderMode = form.field("mode");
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
 * Ouvre le formulaire dans un mode : tout repart des valeurs initiales, le mode
 * est posé, puis l'enregistrement s'il y en a un, champ par champ et `pristine`
 * (B2). La page l'appelle dans un effet de layout : les champs sont déclarés,
 * leurs réactions rejoueront au montage sur des valeurs déjà là (B4).
 *
 * `form.reset()` remet aussi le mode à vide, et seulement ensuite `mode.reset`
 * le pose : un champ monté qui rejoue pendant le `reset()` voit donc un mode
 * vide, jamais le mauvais. Voir « FormController.reset() en une passe ».
 */
export function openOrder(next: OrderMode, record?: VehicleOrderRecord): void {
    form.reset();
    orderMode.reset(next);
    if (record !== undefined) {
        loadVehicleOrderRecord(form, record);
    }
}

/**
 * « Réinitialiser » : `openOrder`, puis le n° de commande rejoue son montage
 * avec le mode en place. Pendant `form.reset()` il a rejoué avec un mode vide,
 * donc sans demander de numéro ; en création, la numérotation automatique doit
 * repartir comme à l'ouverture.
 */
export function resetOrder(next: OrderMode): void {
    openOrder(next);
    form.get("orderNumber")?.reset();
}
