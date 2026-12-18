import { prefillCustomerFromDraft } from "./prefillCustomerFromDraft";

/** Le contact du client, prérempli depuis un brouillon retrouvé par son n° (B46, B47). */
export const prefillCustomerContactFromDraft = prefillCustomerFromDraft("customerContact", (customer) => customer.contact);
