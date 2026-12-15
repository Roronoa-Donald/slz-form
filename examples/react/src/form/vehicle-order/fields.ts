import type { Field } from "slz-form";
import type { AdvisorRecord, DealerRecord, OptionPackRecord } from "@/api/vehicle-order";

/**
 * Commande de véhicule : la carte des champs.
 *
 * Ce formulaire suit une spécification fictive de 80 comportements, B1 à B80,
 * du genre de ceux qu'un back-office accumule : préremplissages, listes
 * dépendantes, verrous par rôle, vérifications distantes. Les tests de
 * `test/vehicle-order.test.ts` les rejouent un par un.
 */

export type OrderMode = "create" | "edit";
export const CHANNELS = ["dealer", "web"] as const;
export type Channel = (typeof CHANNELS)[number];
export const ROLES = ["seller", "salesManager", "trainee"] as const;
export type Role = (typeof ROLES)[number];

/** Ce qu'un `<select>` renvoie est une chaîne : la garde la rend typée sans cast. */
export const isChannel = (value: string): value is Channel => (CHANNELS as readonly string[]).includes(value);
export const isRole = (value: string): value is Role => (ROLES as readonly string[]).includes(value);

/** Une version, rattachée à sa catégorie : le select groupé qui écrit deux valeurs (B35). */
export interface VersionRecord {
    readonly category: string;
}

/**
 * Le contexte d'application — mode, canal, rôle, toggles — est porté par des
 * champs **que la vue ne rend pas**. Tout behavior peut les observer
 * (`hideWhen`, `lockWhile`), et on les change comme n'importe quel champ :
 * rien à ajouter au moteur.
 *
 * Exception : `mode` est **structurel**. Il décide quels champs existent
 * (`referralCode`) et quel validateur est posé (vérification différée en
 * édition), donc il est fixé à la déclaration et ne se change pas après.
 *
 * Tant qu'ils ne sont pas montés, ils ne pèsent ni sur le payload ni sur la
 * validité. `form.mount()` les monte avec les autres : ils entrent alors dans
 * `values()`, et le payload typé (`toVehicleOrderPayload`) est ce qui les
 * tient hors de l'envoi.
 */
export type VehicleOrderContext = {
    mode: OrderMode;
    channel: Channel;
    role: Role;
    /** La numérotation automatique attribue le n° de commande (B23). */
    autoNumbering: boolean;
    /** Feature toggle de la reprise de l'ancien véhicule (B10). */
    tradeInEnabled: boolean;
    /** Une commande déjà livrée masque le financement (B11). */
    delivered: boolean;
    /** L'id de la commande en édition — filtre certaines listes (B43). */
    orderId: string;
};

/**
 * Un `type` et non une `interface` : seule la première porte la signature
 * d'index implicite qu'attend `FieldsShape`.
 */
export type VehicleOrderFields = VehicleOrderContext & {
    // ── identification ──
    orderNumber: string;
    /** Présent en création seulement (B12). */
    referralCode: string;

    // ── client ──
    customerEmail: string;
    customerPhone: string;
    customerContact: string;

    // ── livraison ──
    deliveryCountry: string;
    deliveryRegion: string;
    postcode: string;
    deliveryCity: string;
    /** Stockée compacte (`AB123CD`), affichée formatée (B60). */
    plate: string;

    // ── concessionnaire livreur : 5 champs invisibles sur le canal web (B7) ──
    dealerSearch: Field<string, DealerRecord>;
    dealerCodeSearch: Field<string, DealerRecord>;
    dealerName: string;
    dealerCode: string;
    dealerAddress: string;

    // ── véhicule ──
    brand: string;
    model: string;
    trim: string;
    optionPack: Field<string, OptionPackRecord>;
    gps: boolean;
    sunroof: boolean;
    version: Field<string, VersionRecord>;
    category: string;
    vin: string;

    // ── équipe ──
    advisorSearch: string;
    advisor: Field<string, AdvisorRecord>;
    dealership: string;

    // ── financement ──
    financing: boolean;
    monthlyAmount: number;
    currency: string;

    // ── reprise (feature toggle) ──
    tradeIn: boolean;
    tradeInPlate: string;

    // ── interne ──
    internalNote: string;
};

export type ContextName = keyof VehicleOrderContext;

export const CONTEXT_NAMES: readonly ContextName[] = [
    "mode", "channel", "role", "autoNumbering", "tradeInEnabled", "delivered", "orderId",
];

/** Les 5 champs du concessionnaire, masqués ensemble sur le canal web (B7). */
export const DEALER_FIELDS = [
    "dealerSearch", "dealerCodeSearch", "dealerName", "dealerCode", "dealerAddress",
] as const satisfies readonly (keyof VehicleOrderFields)[];

export const DEFAULT_CONTEXT: VehicleOrderContext = {
    mode: "create",
    channel: "dealer",
    role: "seller",
    autoNumbering: true,
    tradeInEnabled: true,
    delivered: false,
    orderId: "",
};
