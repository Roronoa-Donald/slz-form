import type { Customer } from "../checkOrderNumber";

/** Les numéros déjà pris côté serveur (B46). */
export const TAKEN_ORDER_NUMBERS: readonly string[] = ["CMD-1001", "CMD-1002"];

/** Les brouillons repris par leur numéro, avec leur client (B46). */
export const DRAFTS: Readonly<Record<string, Customer>> = {
    "CMD-2001": { email: "ada@example.com", phone: "+33612345678", contact: "Ada" },
    "CMD-2002": { email: "grace@example.com", phone: "+33698765432", contact: "Grace" },
};
