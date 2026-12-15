import { normalizePhone } from "@/form/vehicle-order/format";
import type { VehicleOrderPatch, VehicleOrderPayload } from "@/form/vehicle-order/payload";
import type { OrderMode } from "@/form/vehicle-order/fields";
import type { Values } from "./values";

/**
 * Le même payload que l'onglet slz-form, construit depuis l'objet `values`.
 * Les deux onglets envoient la même chose : seule la façon de l'obtenir change.
 */

const nullable = (value: string | undefined): string | null => (value === undefined || value.trim() === "" ? null : value);

export function toPayload(values: Values, mode: OrderMode): VehicleOrderPayload {
    const financing = values.financing === true;
    const referral = mode === "create" ? { referralCode: nullable(values.referralCode) } : {};

    return {
        number: values.orderNumber ?? "",
        customer: {
            email: nullable(values.customerEmail),
            phone: nullable(normalizePhone(values.customerPhone ?? "") ?? undefined),
            contact: nullable(values.customerContact),
        },
        delivery: {
            country: values.deliveryCountry ?? "",
            region: nullable(values.deliveryRegion),
            postcode: nullable(values.postcode),
            city: nullable(values.deliveryCity),
            plate: nullable(values.plate),
            dealerCode: nullable(values.dealerCode),
        },
        vehicle: {
            brand: values.brand ?? "",
            model: values.model ?? "",
            trim: nullable(values.trim),
            optionPack: nullable(values.optionPack),
            gps: values.gps === true,
            sunroof: values.sunroof === true,
            version: nullable(values.version),
            category: nullable(values.category),
            vin: nullable(values.vin),
        },
        advisorId: nullable(values.advisor),
        dealershipId: nullable(values.dealership),
        financing: financing
            ? { monthlyAmount: values.monthlyAmount ?? 0, currency: values.currency ?? "" }
            : null,
        tradeInPlate: values.tradeIn === true ? nullable(values.tradeInPlate) : null,
        internalNote: nullable(values.internalNote),
        ...referral,
    };
}

export function toPatch(values: Values, mode: OrderMode): VehicleOrderPatch {
    const { financing } = toPayload(values, mode);
    return { financing };
}
