import { orderBehaviors } from "../orderBehaviors";

const { clearOn } = orderBehaviors;

/**
 * Vidés quand le pays de livraison **passe d'un pays à un autre** : code
 * postal, ville, plaque (B29). Un pays qui arrive sur un champ vide — le
 * préremplissage d'une commande chargée — ou un pays effacé ne vident rien.
 */
export const clearOnCountryChange = clearOn({ watch: ["deliveryCountry"] });
