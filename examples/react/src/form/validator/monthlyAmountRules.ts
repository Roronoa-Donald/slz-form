import { MonthlyAmountValidator } from "./MonthlyAmountValidator";

/** La mensualité, obligatoire et positive quand le financement est coché. */
export const monthlyAmountRules = new MonthlyAmountValidator();
