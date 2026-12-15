import { listVersions } from "@/api/vehicle-order";
import { orderBehaviors } from "@/form/vehicle-order";

const { loadOptions } = orderBehaviors;

/** Le select groupé : la version, et sa catégorie en meta, dérivée ensuite (B35). */
export const loadVersionOptions = loadOptions({
    field: "version",
    fetch: async () => {
        const versions = await listVersions();
        return versions.map(({ value, label, category }) => ({ value, label, meta: { category } }));
    },
});
