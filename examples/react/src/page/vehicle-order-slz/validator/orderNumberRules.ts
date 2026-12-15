import type { FieldNameOf } from "slz-form";
import { DebouncedWhenValidator, orderBehaviors, OrderNumberValidator, type VehicleOrderFields } from "@/form/vehicle-order";

const { watched } = orderBehaviors;

const MODE: readonly FieldNameOf<VehicleOrderFields>[] = ["mode"];

/** En édition, vérifié à chaque frappe mais une seule fois par salve (B51) ; en création, tout de suite. */
export const orderNumberRules = new DebouncedWhenValidator(new OrderNumberValidator(), {
    delay: 300,
    watch: MODE,
    when: (ctx) => watched(ctx, "mode")?.value === "edit",
});
