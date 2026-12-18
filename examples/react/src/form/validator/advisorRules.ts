import { AdvisorActiveValidator } from "./AdvisorActiveValidator";

/** Le conseiller doit être actif ; vérifié à distance (B65). */
export const advisorRules = new AdvisorActiveValidator();
