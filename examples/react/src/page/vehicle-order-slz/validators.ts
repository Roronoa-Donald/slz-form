import type { FieldNameOf } from "slz-form";
import {
    AdvisorActiveValidator,
    DebouncedWhenValidator,
    EmailValidator,
    MonthlyAmountValidator,
    OrderNumberValidator,
    orderBehaviors,
    PhoneValidator,
    PlateValidator,
    PostcodeValidator,
    type VehicleOrderFields,
    VinValidator,
} from "@/form/vehicle-order";

const { watched } = orderBehaviors;

/**
 * Les règles, une instance par champ : un validateur porte l'état de sa
 * dernière passe, il n'est pas partagé entre deux champs.
 */

const MODE: readonly FieldNameOf<VehicleOrderFields>[] = ["mode"];

/** En édition, vérifié à chaque frappe mais une seule fois par salve (B51) ; en création, tout de suite. */
export const orderNumberRules = new DebouncedWhenValidator(new OrderNumberValidator(), {
    delay: 300,
    watch: MODE,
    when: (ctx) => watched(ctx, "mode")?.value === "edit",
});
export const emailRules = new EmailValidator();
export const phoneRules = new PhoneValidator();
export const postcodeRules = new PostcodeValidator();
export const plateRules = new PlateValidator();
/** La plaque reprise est validée contre le pays de livraison, comme la plaque du véhicule : la spécification n'en connaît pas d'autre. */
export const tradeInPlateRules = new PlateValidator();
export const vinRules = new VinValidator();
export const advisorRules = new AdvisorActiveValidator();
export const monthlyAmountRules = new MonthlyAmountValidator();
