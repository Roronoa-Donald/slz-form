import { COUNTRY_OPTIONS, orderBehaviors } from "@/form/vehicle-order";

const { loadOptions } = orderBehaviors;

/** La seule liste statique du formulaire, posée comme les autres : par une réaction. */
export const loadCountryOptions = loadOptions({ field: "deliveryCountry", fetch: () => Promise.resolve(COUNTRY_OPTIONS) });
