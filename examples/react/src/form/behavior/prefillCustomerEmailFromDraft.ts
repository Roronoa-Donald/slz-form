import { prefillCustomerFromDraft } from "./prefillCustomerFromDraft";

/** Le mail du client, prérempli depuis un brouillon retrouvé par son n° (B46, B47). */
export const prefillCustomerEmailFromDraft = prefillCustomerFromDraft("customerEmail", (customer) => customer.email);
