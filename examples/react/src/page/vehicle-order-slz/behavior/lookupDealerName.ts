import { lookupDealerField } from "./lookupDealerField";

/** Le nom du concessionnaire choisi, par l'une ou l'autre recherche (B37) : une réaction par source. */
export const lookupDealerName = lookupDealerField("dealerName", (dealer) => dealer.name);
