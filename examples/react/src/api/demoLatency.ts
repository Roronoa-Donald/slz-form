import type { ApiOperation } from "./ApiOperation";

/** Latences réalistes, pour que les flags `loading` se voient à l'écran. */
export const demoLatency = (operation: ApiOperation): number => {
    switch (operation) {
        case "checkOrderNumber":
        case "getAdvisor":
            return 700;
        case "searchDealers":
        case "searchDealersByCode":
        case "listAdvisors":
            return 450;
        case "saveOrder":
            return 900;
        default:
            return 350;
    }
};
