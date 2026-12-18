/**
 * Les règles de la commande, une instance par champ et par fichier : un
 * validateur porte l'état de sa dernière passe, il n'est pas partagé entre
 * deux champs.
 */
export { advisorRules } from "./advisorRules";
export { emailRules } from "./emailRules";
export { monthlyAmountRules } from "./monthlyAmountRules";
export { orderNumberRules } from "./orderNumberRules";
export { phoneRules } from "./phoneRules";
export { plateRules } from "./plateRules";
export { postcodeRules } from "./postcodeRules";
export { tradeInPlateRules } from "./tradeInPlateRules";
export { vinRules } from "./vinRules";
export * from "./AdvisorActiveValidator";
export * from "./DebouncedWhenValidator";
export * from "./EmailValidator";
export * from "./MonthlyAmountValidator";
export * from "./OrderNumberValidator";
export * from "./PhoneValidator";
export * from "./PlateValidator";
export * from "./PostcodeValidator";
export * from "./VinValidator";
