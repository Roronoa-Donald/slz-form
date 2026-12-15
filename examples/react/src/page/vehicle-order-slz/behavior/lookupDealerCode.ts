import { lookupDealerField } from "./lookupDealerField";

/** Le code du concessionnaire choisi, par l'une ou l'autre recherche (B37) : une réaction par source. */
export const lookupDealerCode = lookupDealerField("dealerCode", (dealer) => dealer.code);
