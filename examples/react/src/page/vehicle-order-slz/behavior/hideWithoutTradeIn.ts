import { orderBehaviors } from "@/form/vehicle-order";

const { hideWhen } = orderBehaviors;

/** Masqué tant que le toggle « reprise » n'est pas activé. */
export const hideWithoutTradeIn = hideWhen({
    watch: ["tradeInEnabled"],
    when: ({ tradeInEnabled }) => tradeInEnabled !== true,
});
