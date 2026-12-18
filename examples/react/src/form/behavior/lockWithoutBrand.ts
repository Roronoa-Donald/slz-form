import { orderBehaviors } from "../orderBehaviors";

const { lockWhile } = orderBehaviors;

/** Verrouillé tant que la marque est vide. */
export const lockWithoutBrand = lockWhile({ watch: ["brand"], when: ({ brand }) => !brand });
