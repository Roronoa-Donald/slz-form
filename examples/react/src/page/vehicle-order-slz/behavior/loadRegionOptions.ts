import { listRegions } from "@/api/vehicle-order";
import { orderBehaviors } from "@/form/vehicle-order";

const { loadOptions } = orderBehaviors;

/** Les régions du pays de livraison, rechargées quand il change. */
export const loadRegionOptions = loadOptions({
    field: "deliveryRegion",
    watch: ["deliveryCountry"],
    fetch: ({ deliveryCountry }) => listRegions(deliveryCountry ?? ""),
});
