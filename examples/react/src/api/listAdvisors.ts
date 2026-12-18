import { call } from "./client";
import { ADVISORS } from "./data";

/** Un conseiller commercial ; `active` à faux bloque la référence (B65). */
export interface AdvisorRecord {
    readonly id: string;
    readonly name: string;
    readonly active: boolean;
}

/**
 * Liste distante paginée avec recherche (B42). `includeId` garantit que la
 * référence courante figure dans la première page, pour que son libellé
 * s'affiche en édition (B44).
 */
export function listAdvisors(query: string, params: { includeId?: string; pageSize?: number } = {}): Promise<readonly AdvisorRecord[]> {
    return call("listAdvisors", query, () => {
        const needle = query.trim().toLowerCase();
        const page = ADVISORS
            .filter((advisor) => advisor.name.toLowerCase().includes(needle))
            .slice(0, params.pageSize ?? 2);
        const current = params.includeId ? ADVISORS.find((advisor) => advisor.id === params.includeId) : undefined;
        return current && !page.includes(current) ? [current, ...page] : page;
    });
}
