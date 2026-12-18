import { orderBehaviors } from "../orderBehaviors";

const { hideWhen } = orderBehaviors;

/** Le stagiaire ne voit que l'identification, le client et la livraison (B14). */
export const hideForTrainee = hideWhen({ watch: ["role"], when: ({ role }) => role === "trainee" });
