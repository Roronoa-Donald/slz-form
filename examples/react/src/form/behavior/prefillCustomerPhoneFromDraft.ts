import { prefillCustomerFromDraft } from "./prefillCustomerFromDraft";

/** Le téléphone du client, prérempli depuis un brouillon retrouvé par son n° (B46, B47). */
export const prefillCustomerPhoneFromDraft = prefillCustomerFromDraft("customerPhone", (customer) => customer.phone);
