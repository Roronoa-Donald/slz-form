import { MonthlyAmountValidator } from "@/form/vehicle-order";

/** La mensualité, obligatoire et positive quand le financement est coché. */
export const monthlyAmountRules = new MonthlyAmountValidator();
