import { call } from "./client";
import { OPTION_PACKS } from "./data";

/** Un pack d'options : le composite qui alimente deux booléens (B34). */
export interface OptionPackRecord {
    readonly id: string;
    readonly label: string;
    readonly gps: boolean;
    readonly sunroof: boolean;
}

export function listOptionPacks(): Promise<readonly OptionPackRecord[]> {
    return call("listOptionPacks", "", () => OPTION_PACKS);
}
