import { call } from "./client";
import { ADVISORS } from "./data";
import type { AdvisorRecord } from "./listAdvisors";

/** Un conseiller par son id, `undefined` s'il n'existe pas. */
export function getAdvisor(id: string): Promise<AdvisorRecord | undefined> {
    return call("getAdvisor", id, () => ADVISORS.find((advisor) => advisor.id === id));
}
