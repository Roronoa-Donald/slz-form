import { useCallback, useSyncExternalStore } from "react";
import type { FieldNameOf } from "slz-form";
import type { VehicleOrderFields } from "@/form/vehicle-order";
import { form } from "../form";

/**
 * Lit la visibilité d'un champ **sans le déclarer**. `useField` déclare le
 * champ au premier appel, et une section rend avant ses enfants : si elle
 * passait par `useField`, le champ naîtrait ici, sans règles ni réactions,
 * et la déclaration de l'enfant arriverait trop tard. La souscription se pose
 * après le rendu, quand l'enfant a déclaré le champ.
 */
export function useWitness(name: FieldNameOf<VehicleOrderFields>): { hidden: boolean } {
    const subscribe = useCallback((listener: () => void) => form.get(name)?.listen(listener) ?? (() => undefined), [name]);
    const hidden = useSyncExternalStore(subscribe, () => form.get(name)?.snapshot.hasFlag("invisible") ?? false);
    return { hidden };
}
