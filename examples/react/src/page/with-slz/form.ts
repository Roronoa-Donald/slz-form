import { ExternalValidator } from "slz-form";
import { hooksFor } from "slz-react-form";
import {
    loadVehicleOrderRecord,
    type OrderMode,
    vehicleOrderForm,
    type VehicleOrderRecord,
} from "@/form";

/** Le formulaire de la commande, celui du registre, sous son nom court pour ce qui l'ouvre et le vide. */
const form = vehicleOrderForm;

/**
 * La vue d'ensemble, pour les seules pièces abonnées au formulaire entier :
 * la barre d'actions et l'inspecteur. Un champ ne passe jamais par là, il se
 * déclare et s'abonne par `useFieldOf`.
 */
export const { useForm } = hooksFor(form);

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
 * `mode` est déclaré par un `HiddenField` sans valeur initiale, et c'est le
 * premier champ du formulaire : `form.reset()` le remet donc à vide avant les
 * autres, et seulement ensuite il est posé ici. Un champ monté qui rejoue
 * pendant le `reset()` voit un mode vide, jamais le mauvais. Voir
 * « FormController.reset() en une passe ».
 */
export function openOrder(next: OrderMode, record?: VehicleOrderRecord): void {
    form.reset();
    form.get("mode")?.reset(next);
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
