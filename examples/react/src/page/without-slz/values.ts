import type { Option } from "@/api/types";
import type { Channel, OrderMode, Role } from "@/form/fields";

/** Les pays servis, la seule liste statique du formulaire. */
export const COUNTRY_OPTIONS: readonly Option[] = [
    { value: "FR", label: "France" },
    { value: "DE", label: "Allemagne" },
    { value: "ES", label: "Espagne" },
    { value: "CH", label: "Suisse" },
];

/**
 * Les valeurs du formulaire, telles que `useState` les tient : un objet plat,
 * une clé par champ. Rien n'y dit si un champ est visible, verrouillé ou en
 * cours de chargement — ces faits vivent dans d'autres états du hook.
 */
export interface Values {
    orderNumber?: string;
    /** Présent en création seulement. */
    referralCode?: string;

    customerEmail?: string;
    customerPhone?: string;
    customerContact?: string;

    deliveryCountry?: string;
    deliveryRegion?: string;
    postcode?: string;
    deliveryCity?: string;
    plate?: string;

    dealerSearch?: string;
    dealerCodeSearch?: string;
    dealerName?: string;
    dealerCode?: string;
    dealerAddress?: string;

    brand?: string;
    model?: string;
    trim?: string;
    optionPack?: string;
    gps?: boolean;
    sunroof?: boolean;
    version?: string;
    category?: string;
    vin?: string;

    advisorSearch?: string;
    advisor?: string;
    dealership?: string;

    financing?: boolean;
    monthlyAmount?: number;
    currency?: string;

    tradeIn?: boolean;
    tradeInPlate?: string;

    internalNote?: string;
}

export type FieldName = keyof Values;

export const FIELD_NAMES: readonly FieldName[] = [
    "orderNumber", "referralCode",
    "customerEmail", "customerPhone", "customerContact",
    "deliveryCountry", "deliveryRegion", "postcode", "deliveryCity", "plate",
    "dealerSearch", "dealerCodeSearch", "dealerName", "dealerCode", "dealerAddress",
    "brand", "model", "trim", "optionPack", "gps", "sunroof", "version", "category", "vin",
    "advisorSearch", "advisor", "dealership",
    "financing", "monthlyAmount", "currency",
    "tradeIn", "tradeInPlate",
    "internalNote",
];

/** Le contexte d'application : ce que l'onglet slz-form tient dans des champs jamais rendus. */
export interface OrderContextState {
    mode: OrderMode;
    channel: Channel;
    role: Role;
    autoNumbering: boolean;
    tradeInEnabled: boolean;
    delivered: boolean;
    orderId: string;
}

/** Tout ce qu'un composant de champ peut afficher : les valeurs du formulaire et le contexte. */
export type Viewable = Values & OrderContextState;
export type ViewName = keyof Viewable;

export const initialContext = (mode: OrderMode): OrderContextState => ({
    mode,
    channel: "dealer",
    role: "seller",
    autoNumbering: true,
    tradeInEnabled: true,
    delivered: false,
    orderId: "",
});
