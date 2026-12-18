import { listRegions } from "@/api";
import { orderBehaviors } from "../orderBehaviors";

const { loadOptions } = orderBehaviors;

/** Les régions du pays de livraison, rechargées quand il change. */
export const loadRegionOptions = loadOptions({
    field: "deliveryRegion",
    watch: ["deliveryCountry"],
    fetch: ({ deliveryCountry }) => listRegions(deliveryCountry ?? ""),
});
