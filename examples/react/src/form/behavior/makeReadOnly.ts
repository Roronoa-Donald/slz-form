import { orderBehaviors } from "../orderBehaviors";

const { readOnly } = orderBehaviors;

/** Un champ dérivé : lisible, jamais saisi (B15). */
export const makeReadOnly = readOnly();
