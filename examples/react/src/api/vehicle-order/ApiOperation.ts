/** Les opérations du serveur, une par fonction de ce dossier. */
export type ApiOperation =
    | "getOrder"
    | "nextOrderNumber"
    | "checkOrderNumber"
    | "searchDealers"
    | "searchDealersByCode"
    | "getDealer"
    | "listBrands"
    | "listModels"
    | "listTrims"
    | "listOptionPacks"
    | "listVersions"
    | "listRegions"
    | "listCurrencies"
    | "listAdvisors"
    | "getAdvisor"
    | "listDealerships"
    | "saveOrder";
