import { orderBehaviors } from "@/form/vehicle-order";

const { hideWhen } = orderBehaviors;

/** Masqué une fois la commande livrée, et pour le stagiaire. */
export const hideWhenDelivered = hideWhen({
    watch: ["delivered", "role"],
    when: ({ delivered, role }) => delivered === true || role === "trainee",
});
