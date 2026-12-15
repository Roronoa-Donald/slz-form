import type { FieldNameOf } from "slz-form";
import type { VehicleOrderFields } from "@/form/vehicle-order";
import { form } from "../form";

type Name = FieldNameOf<VehicleOrderFields>;

/** Le contexte, lu au moment où une réaction rejoue : mode, numérotation, id de la commande. */
export const context = <K extends Name>(name: K) => form.get(name)?.snapshot.value;
