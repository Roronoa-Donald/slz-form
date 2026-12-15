import { orderBehaviors } from "@/form/vehicle-order";

const { hideWhen } = orderBehaviors;

/** Masqué sur le canal web. */
export const hideOnWeb = hideWhen({ watch: ["channel"], when: ({ channel }) => channel === "web" });
