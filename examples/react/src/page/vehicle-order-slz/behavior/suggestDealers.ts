import { searchDealers } from "@/api/vehicle-order";
import { orderBehaviors } from "@/form/vehicle-order";

const { suggest } = orderBehaviors;

/** Annuaire externe par nom : 2 caractères minimum, debounce, frappe jamais bloquée (B36–B39). */
export const suggestDealers = suggest({
    field: "dealerSearch",
    debounce: 250,
    fetch: async ({ value }) => {
        if ((value ?? "").length < 2) {
            return [];
        }
        const dealers = await searchDealers(value ?? "");
        return dealers.map((dealer) => ({ value: dealer.id, label: dealer.name, meta: dealer }));
    },
});
