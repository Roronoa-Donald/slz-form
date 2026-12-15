import type { ReactNode } from "react";
import type { FieldNameOf } from "slz-form";
import type { VehicleOrderFields } from "@/form/vehicle-order";
import { useWitness } from "./useWitness";

/**
 * Une section qui se masque sur un **champ témoin** (B8) : la vue lit un flag,
 * elle ne refait pas la règle. Ses champs restent **montés** : masqués, ils
 * continuent d'envoyer leur valeur (B71). Le témoin est l'un de ses enfants,
 * qui le déclare ; la section ne fait que le lire.
 */
export function WitnessedSection(props: { title: string; witness: FieldNameOf<VehicleOrderFields>; children: ReactNode }) {
    const witness = useWitness(props.witness);

    return (
        <section className="section" hidden={witness.hidden}>
            <h2>{props.title}</h2>
            {props.children}
        </section>
    );
}
