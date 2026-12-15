import type { AnyFieldView } from "../field";

/**
 * Ce que `watched` sait lire : un contexte de behavior comme un contexte de
 * validation — les deux exposent `watched(name)`, non typé.
 */
export interface WatchReader {
    watched(name: string): AnyFieldView | null;
}
