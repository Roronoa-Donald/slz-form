import { orderBehaviors } from "../orderBehaviors";

const { hideWhen } = orderBehaviors;

/** Visible pour le chef des ventes seulement. */
export const hideUnlessSalesManager = hideWhen({ watch: ["role"], when: ({ role }) => role !== "salesManager" });
