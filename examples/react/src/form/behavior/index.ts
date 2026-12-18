/**
 * Les réactions de la commande, une par fichier, nommées par ce qu'elles font :
 * la vue les pose sur ses champs par `behaviors={[…]}`. Chacune observe les
 * champs qu'elle déclare et n'écrit que chez le champ qui la porte.
 */
export { assignOrderNumber } from "./assignOrderNumber";
export { clearOnCountryChange } from "./clearOnCountryChange";
export { copyGpsFromPack } from "./copyGpsFromPack";
export { copySunroofFromPack } from "./copySunroofFromPack";
export { deriveCategoryFromVersion } from "./deriveCategoryFromVersion";
export { hideForTrainee } from "./hideForTrainee";
export { hideInCreate } from "./hideInCreate";
export { hideOnWeb } from "./hideOnWeb";
export { hideUnlessSalesManager } from "./hideUnlessSalesManager";
export { hideWhenDelivered } from "./hideWhenDelivered";
export { hideWithoutTradeIn } from "./hideWithoutTradeIn";
export { loadAdvisorOptions } from "./loadAdvisorOptions";
export { loadBrandOptions } from "./loadBrandOptions";
export { loadChannelOptions } from "./loadChannelOptions";
export { loadCountryOptions } from "./loadCountryOptions";
export { loadCurrencyOptions } from "./loadCurrencyOptions";
export { loadDealershipOptions } from "./loadDealershipOptions";
export { loadModelOptions } from "./loadModelOptions";
export { loadPackOptions } from "./loadPackOptions";
export { loadRegionOptions } from "./loadRegionOptions";
export { loadRoleOptions } from "./loadRoleOptions";
export { loadTrimOptions } from "./loadTrimOptions";
export { loadVersionOptions } from "./loadVersionOptions";
export { lockInEdit } from "./lockInEdit";
export { lockInEditUnlessSalesManager } from "./lockInEditUnlessSalesManager";
export { lockOnWeb } from "./lockOnWeb";
export { lockOnWebInCreate } from "./lockOnWebInCreate";
export { lockOrderNumber } from "./lockOrderNumber";
export { lockWhileCheckingOrder } from "./lockWhileCheckingOrder";
export { lockWithoutBrand } from "./lockWithoutBrand";
export { lockWithoutTradeIn } from "./lockWithoutTradeIn";
export { lookupCountryFromDealer } from "./lookupCountryFromDealer";
export { lookupDealerAddress } from "./lookupDealerAddress";
export { lookupDealerCode } from "./lookupDealerCode";
export { lookupDealerName } from "./lookupDealerName";
export { makeReadOnly } from "./makeReadOnly";
export { prefillCustomerContactFromDraft } from "./prefillCustomerContactFromDraft";
export { prefillCustomerEmailFromDraft } from "./prefillCustomerEmailFromDraft";
export { prefillCustomerPhoneFromDraft } from "./prefillCustomerPhoneFromDraft";
export { suggestDealerCodes } from "./suggestDealerCodes";
export { suggestDealers } from "./suggestDealers";
export { extraBehaviorsFor } from "./extraBehaviorsFor";
