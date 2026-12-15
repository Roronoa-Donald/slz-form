import { isValidVin } from "@/form/vehicle-order/vin";
import { compactPlate, normalizePhone } from "@/formatter";

/**
 * Les règles de validation, à la main : des fonctions pures qui renvoient un
 * message ou rien. Les messages sont ceux de l'onglet slz-form, recopiés :
 * cet onglet n'importe rien du moteur, seulement des types et des fonctions de
 * format partagés par les deux implémentations.
 */

export const REQUIRED_MESSAGE = "Champ obligatoire";
export const ORDER_NUMBER_FORMAT = "Format attendu : CMD-0000";
export const ORDER_NUMBER_TAKEN = "Ce numéro de commande existe déjà";
export const EMAIL_FORMAT = "Adresse email invalide";
export const PHONE_FORMAT = "Numéro de téléphone invalide";
export const POSTCODE_FORMAT = "Code postal invalide pour le pays de livraison";
export const PLATE_FORMAT = "Plaque invalide pour le pays de livraison";
export const VIN_INVALID = "VIN invalide : 17 caractères et une clé de contrôle correcte";
export const ADVISOR_INACTIVE = "Ce conseiller n'est plus actif";
export const AMOUNT_REQUIRED = "Montant obligatoire quand un financement est demandé";
export const AMOUNT_POSITIVE = "Le montant doit être strictement positif";
/** Une vérification distante qui n'a pas pu rendre de verdict : bloquant, affiché une fois touché. */
export const UNVERIFIED_MESSAGE = "Vérification indisponible";

const isBlank = (value: string | undefined): boolean => value === undefined || value.trim() === "";

export const required = (value: unknown): string | undefined =>
    (value === undefined || (typeof value === "string" && value.trim() === "") ? REQUIRED_MESSAGE : undefined);

export const orderNumberFormat = (value: string | undefined): string | undefined =>
    (isBlank(value) || /^CMD-\d{4}$/.test(value ?? "") ? undefined : ORDER_NUMBER_FORMAT);

export const emailFormat = (value: string | undefined): string | undefined =>
    (isBlank(value) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((value ?? "").trim()) ? undefined : EMAIL_FORMAT);

export const phoneFormat = (value: string | undefined): string | undefined =>
    (isBlank(value) || normalizePhone(value ?? "") !== null ? undefined : PHONE_FORMAT);

const POSTCODE_PATTERNS: Readonly<Record<string, RegExp>> = {
    FR: /^\d{5}$/, DE: /^\d{5}$/, ES: /^\d{5}$/, CH: /^\d{4}$/,
};

export const postcodeFormat = (value: string | undefined, country: string | undefined): string | undefined => {
    if (isBlank(value)) {
        return undefined;
    }
    const pattern = country === undefined ? undefined : POSTCODE_PATTERNS[country];
    return pattern !== undefined && !pattern.test((value ?? "").trim()) ? POSTCODE_FORMAT : undefined;
};

const PLATE_PATTERNS: Readonly<Record<string, RegExp>> = {
    FR: /^[A-Z]{2}\d{3}[A-Z]{2}$/,
    DE: /^[A-Z]{1,3}[A-Z]{1,2}\d{1,4}$/,
};
const PLATE_FALLBACK = /^[A-Z0-9]{4,10}$/;

export const plateFormat = (value: string | undefined, country: string | undefined): string | undefined => {
    if (isBlank(value)) {
        return undefined;
    }
    const pattern = (country === undefined ? undefined : PLATE_PATTERNS[country]) ?? PLATE_FALLBACK;
    return pattern.test(compactPlate(value ?? "")) ? undefined : PLATE_FORMAT;
};

export const vinChecksum = (value: string | undefined): string | undefined =>
    (isBlank(value) || isValidVin((value ?? "").trim()) ? undefined : VIN_INVALID);

export const monthlyAmount = (value: number | undefined, financing: boolean): string | undefined => {
    if (value === undefined) {
        return financing ? AMOUNT_REQUIRED : undefined;
    }
    return value > 0 ? undefined : AMOUNT_POSITIVE;
};
