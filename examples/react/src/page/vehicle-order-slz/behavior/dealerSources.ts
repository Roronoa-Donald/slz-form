/** Les deux champs de recherche du concessionnaire livreur : par nom, par code. */
export type DealerSource = "dealerSearch" | "dealerCodeSearch";
export const DEALER_SOURCES: readonly DealerSource[] = ["dealerSearch", "dealerCodeSearch"];
