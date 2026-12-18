import { orderBehaviors } from "../orderBehaviors";

const { hideWhen } = orderBehaviors;

/** Masqué sur le canal web. */
export const hideOnWeb = hideWhen({ watch: ["channel"], when: ({ channel }) => channel === "web" });
