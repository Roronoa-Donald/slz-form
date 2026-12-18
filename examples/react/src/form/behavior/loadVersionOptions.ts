import { listVersions } from "@/api";
import { orderBehaviors } from "../orderBehaviors";

const { loadOptions } = orderBehaviors;

/** Le select groupé : la version, et sa catégorie en meta, dérivée ensuite (B35). */
export const loadVersionOptions = loadOptions({
    field: "version",
    fetch: async () => {
        const versions = await listVersions();
        return versions.map(({ value, label, category }) => ({ value, label, meta: { category } }));
    },
});
