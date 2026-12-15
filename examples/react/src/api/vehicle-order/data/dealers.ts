import type { DealerRecord } from "../searchDealers";

export const DEALERS: readonly DealerRecord[] = [
    { id: "d-1", name: "Garage du Lac", code: "LAC01", address: "1 quai du Lac, Annecy", country: "FR" },
    { id: "d-2", name: "Garage de la Gare", code: "GAR02", address: "2 place de la Gare, Lyon", country: "FR" },
    { id: "d-3", name: "Autohaus Nord", code: "NOR03", address: "3 Nordstraße, Berlin", country: "DE" },
    { id: "d-4", name: "Motor Sur", code: "SUR04", address: "4 calle del Sur, Madrid", country: "ES" },
];
