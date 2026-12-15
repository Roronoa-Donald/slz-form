import { orderBehaviors } from "@/form/vehicle-order";

const { lockWhile } = orderBehaviors;

/** Le pays de livraison est fixé à la création. */
export const lockInEdit = lockWhile({ watch: ["mode"], when: ({ mode }) => mode === "edit" });
