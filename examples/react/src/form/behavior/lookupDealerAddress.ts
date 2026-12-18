import { lookupDealerField } from "./lookupDealerField";

/** Le adresse du concessionnaire choisi, par l'une ou l'autre recherche (B37) : une réaction par source. */
export const lookupDealerAddress = lookupDealerField("dealerAddress", (dealer) => dealer.address);
