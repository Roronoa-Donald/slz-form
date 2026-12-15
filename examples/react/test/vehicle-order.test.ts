/**
 * Commande de véhicule : les 80 comportements de la spécification, rejoués
 * un par un contre le moteur.
 *
 * Légende des titres :
 *   🐛  un piège classique de ce genre de formulaire — le test prouve que le moteur l'évite ;
 *   🕳️  un trou de slz-form, écrit en `it.fails` : il passera le jour où le
 *       trou sera comblé, et cassera alors pour qu'on le retire ;
 *   ⬜  hors moteur (vue, routing), noté en `it.todo` pour garder la numérotation.
 */
import { FormController, type FieldNameOf } from "slz-form";
import { describe, expect, it } from "vitest";
import { apiCalls, configureApi, resetApi, saveOrder, savedOrders, type ApiOptions } from "@/api/vehicle-order";
import {
    ADVISOR_INACTIVE,
    declareVehicleOrder,
    CONTEXT_NAMES,
    compactPlate,
    formatPlate,
    loadVehicleOrderRecord,
    ORDER_NUMBER_TAKEN,
    PLATE_FORMAT,
    toVehicleOrderPatch,
    toVehicleOrderPayload,
    type VehicleOrderContext,
    type VehicleOrderFields,
    type VehicleOrderRecord,
} from "@/form/vehicle-order";
import { until, wait } from "./helpers";

let sequence = 0;

/** Un formulaire neuf, déclaré, dont tous les champs **rendus** sont montés. */
function setup(context: Partial<VehicleOrderContext> = {}, apiOptions: ApiOptions = {}) {
    resetApi();
    configureApi(apiOptions);
    sequence += 1;
    const form = new FormController<VehicleOrderFields>({ name: `vehicle-order-${sequence}`, settleTimeout: 1500 });
    const order = declareVehicleOrder(form, { autoNumbering: false, ...context });

    // Comme la vue : chaque champ rendu se monte ; le contexte, lui, n'est pas rendu.
    const rendered = form.names().filter((name) => !(CONTEXT_NAMES as readonly string[]).includes(name));
    for (const name of rendered) {
        form.get(name)?.mount();
    }

    const field = <K extends FieldNameOf<VehicleOrderFields>>(name: K) => {
        const controller = form.get(name);
        if (!controller) {
            throw new Error(`[test] champ "${name}" absent`);
        }
        return controller;
    };

    /** Attend que plus rien ne soit en vol. */
    const settled = () => until(() => !form.isBusy);

    /** Le minimum pour qu'une commande soit valide. */
    const fillValid = async () => {
        field("orderNumber").change("CMD-2999");
        field("deliveryCountry").change("FR");
        field("brand").change("aurora");
        await until(() => field("model").snapshot.options.length > 0);
        field("model").change("aurora-city");
        await settled();
    };

    return { ...order, form, field, settled, fillValid };
}

const RECORD: VehicleOrderRecord = {
    id: "CMD-1001",
    number: "CMD-1001",
    customerEmail: "ada@example.com",
    customerPhone: "06 12 34 56 78",
    customerContact: "Ada",
    deliveryCountry: "CH",
    postcode: "1200",
    plate: "AB123CD",
    brand: "aurora",
    model: "aurora-city",
    trim: "comfort",
    optionPack: "nav",
    version: "suv-2.0",
    advisorId: "a-4",
    financing: { monthlyAmount: 350, currency: "EUR" },
    delivered: false,
};

// ═══════════════════════════════════════════════════════════════════════════
describe("Valeurs initiales et cycle de vie", () => {
    it("B1 — les valeurs initiales constantes, dont le contexte venu de l'environnement", () => {
        const { field } = setup();
        expect(field("mode").snapshot.value).toBe("create");
        expect(field("tradeInEnabled").snapshot.value).toBe(true);
        expect(field("deliveryCountry").snapshot.value).toBeUndefined();
    });

    it("B2 — en édition, l'enregistrement est normalisé au chargement et les champs restent pristine", async () => {
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, RECORD);
        await settled();

        expect(field("customerPhone").snapshot.value).toBe("+33612345678");
        expect(field("customerPhone").hasFlag("pristine")).toBe(true);
        expect(field("customerPhone").hasFlag("touched")).toBe(false);
        expect(field("currency").snapshot.value).toBe("EUR");
    });

    it("B3 — 🐛 l'état se resynchronise quand l'enregistrement change, au lieu d'une initialisation unique", async () => {
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, RECORD);
        await settled();
        loadVehicleOrderRecord(form, { ...RECORD, customerContact: "Grace", plate: "ZZ999ZZ" });
        await settled();

        expect(field("customerContact").snapshot.value).toBe("Grace");
        expect(field("plate").snapshot.value).toBe("ZZ999ZZ");
    });

    it.fails("B3 — 🕳️ `form.reset()` ne revient pas à l'enregistrement chargé : pas de nouvelle valeur initiale", async () => {
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, RECORD);
        await settled();
        field("customerContact").change("brouillon");
        form.reset();

        expect(field("customerContact").snapshot.value).toBe("Ada");
    });

    it.todo("B4 — ⬜ formulaire monté une fois les données chargées : la vue");

    it("B5 — 🐛 démonter un champ avorte son appel en vol : rien n'est écrit après", async () => {
        const { field, settled } = setup({}, { latency: (op) => (op === "getDealer" ? 60 : 0) });
        field("dealerSearch").change("d-1");
        await until(() => field("dealerName").hasFlag("loading"));
        field("dealerName").unmount();
        await wait(100);
        await settled();

        expect(field("dealerName").snapshot.value).toBeUndefined();
        expect(field("dealerName").hasFlag("loading")).toBe(false);
    });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("Visibilité", () => {
    it("B6 B7 B8 — le canal masque les 5 champs du concessionnaire d'un coup, et les rend", () => {
        const { field } = setup();
        const dealerFields = ["dealerSearch", "dealerCodeSearch", "dealerName", "dealerCode", "dealerAddress"] as const;
        expect(dealerFields.every((name) => !field(name).hasFlag("invisible"))).toBe(true);

        field("channel").change("web");
        expect(dealerFields.every((name) => field(name).hasFlag("invisible"))).toBe(true);
        // La section se masque sur un champ témoin : c'est tout ce que la vue lit.
        expect(field("dealerSearch").hasFlag("invisible")).toBe(true);

        field("channel").change("dealer");
        expect(dealerFields.every((name) => !field(name).hasFlag("invisible"))).toBe(true);
    });

    it("B9 — un champ visible seulement avec la permission", () => {
        const { field } = setup();
        expect(field("internalNote").hasFlag("invisible")).toBe(true);
        field("role").change("salesManager");
        expect(field("internalNote").hasFlag("invisible")).toBe(false);
    });

    it("B10 — une section derrière un feature toggle", () => {
        const { field } = setup({ tradeInEnabled: false });
        expect(field("tradeIn").hasFlag("invisible")).toBe(true);
        expect(field("tradeInPlate").hasFlag("invisible")).toBe(true);
        field("tradeInEnabled").change(true);
        expect(field("tradeIn").hasFlag("invisible")).toBe(false);
    });

    it("B11 — en édition, une commande livrée masque le financement", async () => {
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, { ...RECORD, delivered: true });
        await settled();
        expect(field("financing").hasFlag("invisible")).toBe(true);
        expect(field("monthlyAmount").hasFlag("invisible")).toBe(true);
        expect(field("currency").hasFlag("invisible")).toBe(true);
    });

    it("B12 — un champ présent en création, absent en édition — et absent du payload", () => {
        const create = setup({ mode: "create" });
        const edit = setup({ mode: "edit" });
        expect(create.form.has("referralCode")).toBe(true);
        expect(edit.form.has("referralCode")).toBe(false);
        expect("referralCode" in toVehicleOrderPayload(create.form)).toBe(true);
        expect("referralCode" in toVehicleOrderPayload(edit.form)).toBe(false);
    });

    it.todo("B13 — ⬜ widget différent selon le mode ou le canal : la vue");

    it("B14 — le stagiaire : la plupart des sections masquées, le reste éditable ; le bouton est une garde de vue", async () => {
        const { field, settled } = setup({ role: "trainee" });
        await settled();
        expect(field("dealerSearch").hasFlag("invisible")).toBe(true);
        expect(field("brand").hasFlag("invisible")).toBe(true);
        expect(field("advisor").hasFlag("invisible")).toBe(true);
        expect(field("financing").hasFlag("invisible")).toBe(true);
        expect(field("tradeIn").hasFlag("invisible")).toBe(true);
        expect(field("internalNote").hasFlag("invisible")).toBe(true);
        expect(field("deliveryCountry").hasFlag("invisible")).toBe(false);
        field("customerContact").change("Ada");
        expect(field("customerContact").snapshot.value).toBe("Ada");
        expect(field("customerContact").hasFlag("locked")).toBe(false);
    });

    it("B15 — un champ dérivé, en lecture seule, rempli par le concessionnaire choisi", async () => {
        const { field, settled } = setup();
        expect(field("dealerAddress").hasFlag("readonly")).toBe(true);
        field("dealerSearch").change("d-2");
        await settled();
        expect(field("dealerAddress").snapshot.value).toBe("2 place de la Gare, Lyon");
    });

    it.todo("B16 — ⬜ accès aux routes : le routing");
});

// ═══════════════════════════════════════════════════════════════════════════
describe("Éditabilité et verrouillage", () => {
    it("le pays de livraison est fixé à la création : verrouillé en édition", () => {
        expect(setup({ mode: "edit" }).field("deliveryCountry").hasFlag("locked")).toBe(true);
        expect(setup({ mode: "create" }).field("deliveryCountry").hasFlag("locked")).toBe(false);
    });

    it("en édition, choisir un concessionnaire ne réécrit pas le pays verrouillé", async () => {
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, RECORD);
        await settled();
        field("dealerSearch").change("d-1"); // Garage du Lac, FR
        await settled();
        expect(field("dealerName").snapshot.value).toBe("Garage du Lac");
        expect(field("deliveryCountry").snapshot.value).toBe("CH");
        expect(field("postcode").snapshot.value).toBe("1200");
    });

    it("B17 — sur le web, en création, rien n'est éditable sauf pour le chef des ventes", async () => {
        const { field, settled } = setup({ channel: "web" });
        await settled();
        expect(field("customerEmail").hasFlag("locked")).toBe(true);
        expect(field("financing").hasFlag("locked")).toBe(true);
        field("role").change("salesManager");
        expect(field("customerEmail").hasFlag("locked")).toBe(false);
        expect(field("financing").hasFlag("locked")).toBe(false);
    });

    it("B18 — sur le web, en édition, le financement reste éditable par tous, le reste seulement par le chef des ventes", async () => {
        const { form, field, settled } = setup({ mode: "edit", channel: "web" });
        loadVehicleOrderRecord(form, RECORD);
        await settled();
        expect(field("monthlyAmount").hasFlag("locked")).toBe(false);
        expect(field("currency").hasFlag("locked")).toBe(false);
        expect(field("customerEmail").hasFlag("locked")).toBe(true);
        expect(field("brand").hasFlag("locked")).toBe(true);
        field("role").change("salesManager");
        expect(field("customerEmail").hasFlag("locked")).toBe(false);
        field("channel").change("dealer");
        field("role").change("seller");
        expect(field("customerEmail").hasFlag("locked")).toBe(false);
    });

    it("B19 — la concession de rattachement : libre en création, réservée au chef des ventes en édition", async () => {
        const create = setup({ mode: "create" });
        await create.settled(); // la liste se charge au montage : verrouillée pendant ce temps (B25)
        expect(create.field("dealership").hasFlag("locked")).toBe(false);
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, { ...RECORD, delivered: true });
        await settled();
        expect(field("dealership").hasFlag("locked")).toBe(true);
        expect(field("brand").hasFlag("locked")).toBe(false); // « livrée » ne fige pas le véhicule
        field("role").change("salesManager");
        expect(field("dealership").hasFlag("locked")).toBe(false);
    });

    it("B20 B24 — le n° de commande se verrouille selon le canal et le mode", async () => {
        const { field, settled } = setup({ mode: "edit", channel: "web" });
        await settled();
        expect(field("orderNumber").hasFlag("locked")).toBe(true);
        field("channel").change("dealer");
        expect(field("orderNumber").hasFlag("locked")).toBe(false);
    });

    it("B21 — tout est verrouillé pendant l'envoi, puis relâché", async () => {
        const { form, field, fillValid } = setup({}, { latency: (op) => (op === "checkOrderNumber" ? 60 : 0) });
        await fillValid();
        const pending = form.submit();
        await until(() => field("plate").hasFlag("submitting", "locked"));
        expect(form.snapshot.status).toBe("submitting");
        expect(await pending).toBe(true);
        expect(field("plate").hasFlag("locked")).toBe(false);
        expect(field("plate").hasFlag("submitting")).toBe(false);
    });

    it("B22 — 🐛 la vérification du n° fige **tous** les champs du client, de façon cohérente", async () => {
        const { field } = setup({}, { latency: (op) => (op === "checkOrderNumber" ? 60 : 0) });
        field("orderNumber").change("CMD-2001");
        await until(() => field("orderNumber").hasFlag("loading"));
        expect(field("customerEmail").hasFlag("locked")).toBe(true);
        expect(field("customerPhone").hasFlag("locked")).toBe(true);
        expect(field("customerContact").hasFlag("locked")).toBe(true);
        await until(() => !field("customerContact").hasFlag("locked"), { timeout: 3000 });
        expect(field("customerEmail").hasFlag("locked")).toBe(false);
    });

    it("B23 — numérotation automatique : attribué au montage, verrouillé, pristine", async () => {
        const { field, settled } = setup({ autoNumbering: true });
        expect(field("orderNumber").hasFlag("loading", "locked")).toBe(true);
        await settled();
        expect(field("orderNumber").snapshot.value).toBe("CMD-3001");
        expect(field("orderNumber").hasFlag("locked")).toBe(true);
        expect(field("orderNumber").hasFlag("pristine")).toBe(true);
    });

    it("B25 — un select est désactivé pendant le chargement de ses options", async () => {
        const { field, settled } = setup({}, { latency: (op) => (op === "listBrands" ? 60 : 0) });
        expect(field("brand").hasFlag("loading", "locked")).toBe(true);
        await settled();
        expect(field("brand").hasFlag("locked")).toBe(false);
        expect(field("brand").snapshot.options).toHaveLength(3);
    });

    it("B26 — l'enfant reste verrouillé tant que le parent est vide", async () => {
        const { field, settled } = setup();
        await settled();
        expect(field("model").hasFlag("locked")).toBe(true);
        field("brand").change("aurora");
        await settled();
        expect(field("model").hasFlag("locked")).toBe(false);
    });

    it("B27 — un select à option unique est choisi et figé", async () => {
        const { field, settled } = setup();
        field("brand").change("aurora");
        await settled();
        field("model").change("aurora-gt");
        await settled();
        expect(field("trim").snapshot.options).toHaveLength(1);
        expect(field("trim").snapshot.value).toBe("sport");
        expect(field("trim").hasFlag("locked")).toBe(true);
    });

    it.todo("B28 — ⬜ un select obligatoire ne peut pas être vidé : la vue");
});

// ═══════════════════════════════════════════════════════════════════════════
describe("Dépendances", () => {
    it("B29 — changer le pays vide 3 dépendants sans les toucher, et recharge 2 listes", async () => {
        const { field, settled } = setup();
        field("deliveryCountry").change("FR");
        await settled();
        field("postcode").change("75001");
        field("deliveryCity").change("Paris");
        field("plate").change("AB123CD");
        expect(field("deliveryRegion").snapshot.options.map((option) => option.value)).toEqual(["idf", "ara"]);

        field("deliveryCountry").change("DE");
        await settled();
        expect(field("postcode").snapshot.value).toBeUndefined();
        expect(field("deliveryCity").snapshot.value).toBeUndefined();
        expect(field("plate").snapshot.value).toBeUndefined();
        expect(field("postcode").hasFlag("touched")).toBe(false);
        expect(field("deliveryRegion").snapshot.options.map((option) => option.value)).toEqual(["by", "be"]);
        expect(field("currency").snapshot.options.map((option) => option.value)).toEqual(["EUR"]);
    });

    it("B29 — 🐛 la réponse d'un pays abandonné arrive en retard : elle est ignorée", async () => {
        const { field, settled } = setup({}, {
            latency: (op, arg) => (op === "listRegions" && arg === "FR" ? 80 : 0),
        });
        field("deliveryCountry").change("FR");
        field("deliveryCountry").change("DE");
        await wait(120);
        await settled();
        expect(field("deliveryRegion").snapshot.options.map((option) => option.value)).toEqual(["by", "be"]);
    });

    it("B30 — le pays fixe les règles de format, et la règle est rejouée quand il change", async () => {
        const { field, settled } = setup();
        field("deliveryCountry").change("FR");
        field("tradeIn").change(true);
        field("tradeInPlate").change("AB-123-CD");
        await settled();
        expect(field("tradeInPlate").snapshot.errors).toEqual([]);

        field("deliveryCountry").change("DE");
        await settled();
        expect(field("tradeInPlate").snapshot.errors).toEqual([PLATE_FORMAT]);
    });

    it("B31 — 🐛 parent → enfant : vidé, rechargé, et la réponse périmée ignorée", async () => {
        const { field, settled } = setup({}, {
            latency: (op, arg) => (op === "listModels" && arg === "aurora" ? 80 : 0),
        });
        await settled();
        field("brand").change("aurora");
        field("brand").change("cometa");
        await wait(120);
        await settled();
        expect(field("model").snapshot.value).toBeUndefined();
        expect(field("model").snapshot.options).toHaveLength(3);
    });

    it("B32 — la valeur par défaut est choisie dans la liste une fois chargée, si le champ est vide", async () => {
        const { field, settled } = setup();
        field("brand").change("aurora");
        await settled();
        field("model").change("aurora-city");
        await settled();
        expect(field("trim").snapshot.value).toBe("base");
        expect(field("trim").hasFlag("locked")).toBe(false);
        expect(field("trim").hasFlag("pristine")).toBe(true);
    });

    it("B32 — 🐛 la réponse périmée d'une liste « puis » est ignorée : finition et verrou viennent du dernier modèle", async () => {
        const { field, settled } = setup({}, {
            latency: (op, arg) => (op === "listTrims" && arg === "aurora-city" ? 80 : 0),
        });
        field("brand").change("aurora");
        await until(() => field("model").snapshot.options.length > 0);
        field("model").change("aurora-city");
        field("model").change("aurora-gt");
        await wait(120);
        await settled();
        expect(field("trim").snapshot.value).toBe("sport");
        expect(field("trim").hasFlag("locked")).toBe(true);
    });

    it("B33 — 🐛 la devise enregistrée n'est plus écrasée par la première option au rechargement", async () => {
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, RECORD); // CH, dont la première devise est CHF
        await settled();
        expect(field("currency").snapshot.options.map((option) => option.value)).toEqual(["CHF", "EUR"]);
        expect(field("currency").snapshot.value).toBe("EUR");
    });

    it("B34 — un composite alimente deux booléens, chacun chez lui", async () => {
        const { field, settled } = setup();
        await settled();
        field("optionPack").change("nav");
        expect(field("gps").snapshot.value).toBe(true);
        expect(field("sunroof").snapshot.value).toBe(false);
        field("optionPack").change("full");
        expect(field("sunroof").snapshot.value).toBe(true);
    });

    it("B35 — un select groupé écrit deux valeurs : la version, et sa catégorie", async () => {
        const { field, settled } = setup();
        await settled();
        field("version").change("suv-2.0");
        expect(field("category").snapshot.value).toBe("suv");
        field("version").change("city-e");
        expect(field("category").snapshot.value).toBe("citadine");
    });

    it("B36 — un résultat externe remplit nom, code, adresse et pays ; les dépendants du pays suivent", async () => {
        const { field, settled } = setup();
        field("dealerSearch").change("d-3");
        await settled();
        expect(field("dealerName").snapshot.value).toBe("Autohaus Nord");
        expect(field("dealerCode").snapshot.value).toBe("NOR03");
        expect(field("dealerAddress").snapshot.value).toBe("3 Nordstraße, Berlin");
        expect(field("deliveryCountry").snapshot.value).toBe("DE");
        expect(field("deliveryRegion").snapshot.options.map((option) => option.value)).toEqual(["by", "be"]);
    });

    it("B37 — deux champs de recherche remplissent le même ensemble", async () => {
        const { field, settled } = setup();
        field("dealerCodeSearch").change("d-4");
        await settled();
        expect(field("dealerName").snapshot.value).toBe("Motor Sur");
        expect(field("deliveryCountry").snapshot.value).toBe("ES");
    });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("Asynchrone", () => {
    it("B38 B39 — recherche externe : minimum de caractères, debounce, résultats normalisés, frappe jamais bloquée", async () => {
        const { field } = setup();
        field("dealerSearch").change("g");
        field("dealerSearch").change("ga");
        field("dealerSearch").change("gar");
        expect(field("dealerSearch").hasFlag("loading")).toBe(true);
        expect(field("dealerSearch").hasFlag("locked")).toBe(false);
        await until(() => field("dealerSearch").snapshot.options.length === 2);
        expect(apiCalls("searchDealers")).toBe(1);
        expect(field("dealerSearch").snapshot.options[0]?.meta.code).toBe("LAC01");

        field("dealerSearch").change("g");
        await until(() => field("dealerSearch").snapshot.options.length === 0);
        expect(apiCalls("searchDealers")).toBe(1);
    });

    it("B40 — 🐛 soumettre fait partir le différé sans attendre ; effacer ne vide pas les champs préremplis", async () => {
        const { form, field, fillValid } = setup();
        await fillValid();
        field("orderNumber").change("CMD-2001");
        expect(await form.submit()).toBe(true);
        expect(field("customerEmail").snapshot.value).toBe("ada@example.com");

        field("orderNumber").change("");
        await wait(350);
        expect(field("customerEmail").snapshot.value).toBe("ada@example.com");
    });

    it("B41 — 🐛 réponses dans le désordre : le dernier verdict est celui de la dernière valeur", async () => {
        const { field, settled } = setup({}, {
            latency: (op, arg) => (op === "checkOrderNumber" && arg === "CMD-1001" ? 80 : 0),
        });
        field("orderNumber").change("CMD-1001"); // pris, lent
        field("orderNumber").change("CMD-2999"); // libre, rapide
        await wait(120);
        await settled();
        expect(field("orderNumber").snapshot.errors).toEqual([]);
    });

    it("B42 — liste distante paginée avec recherche debouncée, utilisable pendant le chargement", async () => {
        const { field, settled } = setup();
        await settled();
        expect(apiCalls("listAdvisors")).toBe(1);
        field("advisorSearch").change("a");
        field("advisorSearch").change("al");
        expect(field("advisor").hasFlag("loading")).toBe(true);
        expect(field("advisor").hasFlag("locked")).toBe(false);
        await until(() => field("advisor").snapshot.options.some((option) => option.label === "Alan"));
        expect(apiCalls("listAdvisors")).toBe(2);
    });

    it("B43 — une liste filtrée selon l'enregistrement courant : la concession ouverte par la commande n'est pas éligible", async () => {
        const { field, settled } = setup({ mode: "edit", orderId: "CMD-1001" });
        field("deliveryCountry").change("FR");
        await settled();
        expect(field("dealership").snapshot.options.map((option) => option.value)).toEqual(["s-fr-2"]);
    });

    it("B44 — 🐛 le libellé d'une référence hors première page est chargé avec la liste", async () => {
        const { form, field, settled } = setup({ mode: "edit" });
        loadVehicleOrderRecord(form, RECORD); // a-4, Linus, absent des 2 premiers
        await settled();
        expect(field("advisor").snapshot.options.map((option) => option.label)).toContain("Linus");
    });

    it("B45 — 🐛 la soumission attend la vérification en vol : la référence part, et jamais à null", async () => {
        const { form, field, fillValid } = setup({}, { latency: (op) => (op === "getAdvisor" ? 100 : 0) });
        await fillValid();
        field("advisor").change("a-1");
        expect(field("advisor").hasFlag("loading")).toBe(true);
        expect(await form.submit()).toBe(true);
        expect(toVehicleOrderPayload(form).advisorId).toBe("a-1");

        field("advisor").change("a-3"); // inactif
        expect(await form.submit()).toBe(false);
    });

    it("B46 — vérification du n° : pris → refus, brouillon → préremplissage, libre → rien", async () => {
        const { field, settled } = setup();
        field("orderNumber").change("CMD-1001");
        await settled();
        expect(field("orderNumber").snapshot.errors).toEqual([ORDER_NUMBER_TAKEN]);

        field("orderNumber").change("CMD-2001");
        await until(() => field("customerEmail").snapshot.value !== undefined);
        // Le préremplissage et la vérification du n° courent en parallèle : le
        // verdict « pris » reste affiché tant que la nouvelle passe n'a pas conclu.
        await settled();
        expect(field("orderNumber").snapshot.errors).toEqual([]);
        expect(field("customerEmail").snapshot.value).toBe("ada@example.com");
        expect(field("customerPhone").snapshot.value).toBe("+33612345678");
        expect(field("customerContact").snapshot.value).toBe("Ada");
        expect(field("customerEmail").hasFlag("pristine")).toBe(true);
    });

    it("B47 — le préremplissage passe par-dessus la saisie, sauf si l'utilisateur tape pendant l'appel", async () => {
        const { field, settled } = setup({}, { latency: (op) => (op === "getDealer" ? 80 : 0) });
        field("customerEmail").change("me@example.com");
        field("orderNumber").change("CMD-2001");
        await settled();
        expect(field("customerEmail").snapshot.value).toBe("ada@example.com");

        // Un appel en vol : ce que l'utilisateur tape pendant ce temps gagne.
        field("dealerSearch").change("d-1");
        await until(() => field("dealerName").hasFlag("loading"));
        field("dealerName").change("Mon garage");
        await settled();
        expect(field("dealerName").snapshot.value).toBe("Mon garage");
        expect(field("dealerCode").snapshot.value).toBe("LAC01");
    });

    it("B48 — 🐛 le préremplissage lit le résultat de **sa** passe, jamais de la précédente", async () => {
        const { field, settled } = setup({}, {
            latency: (op, arg) => (op === "checkOrderNumber" && arg === "CMD-2001" ? 500 : 0),
        });
        field("orderNumber").change("CMD-2001");
        await wait(320);
        field("orderNumber").change("CMD-2002");
        await until(() => field("customerContact").snapshot.value === "Grace");
        await wait(600);
        await settled();
        expect(field("customerContact").snapshot.value).toBe("Grace");
        expect(field("customerEmail").snapshot.value).toBe("grace@example.com");
    });

    it("B49 — 🐛 un seul verdict par passe", async () => {
        const { field, settled } = setup();
        field("orderNumber").change("CMD-1001");
        await settled();
        expect(field("orderNumber").snapshot.issues.map((issue) => issue.code)).toEqual(["taken"]);
    });

    it("B50 — 🐛 une erreur HTTP ne fige rien : le champ dit « non vérifié » et bloque, le formulaire rend la main", async () => {
        const { form, field, settled } = setup({}, { fail: (op) => op === "checkOrderNumber" });
        field("orderNumber").change("CMD-2999");
        await settled();
        expect(field("orderNumber").hasFlag("loading")).toBe(false);
        expect(field("orderNumber").snapshot.issues.map((issue) => issue.code)).toEqual(["unverified"]);
        expect(field("customerEmail").hasFlag("locked")).toBe(false);
        expect(form.engineErrors.some((error) => error.scope === "validator")).toBe(true);
        expect(form.snapshot.status).toBe("idle");
    });

    it("B51 — 🐛 en édition, la vérification à chaque frappe : une par salve, visible, bloquante", async () => {
        const { field, settled } = setup({ mode: "edit", orderId: "CMD-1002" });
        field("orderNumber").change("CMD-1");
        field("orderNumber").change("CMD-10");
        field("orderNumber").change("CMD-1001");
        expect(field("orderNumber").hasFlag("loading")).toBe(true);
        await settled();
        expect(apiCalls("checkOrderNumber")).toBe(1);
        expect(field("orderNumber").snapshot.errors).toEqual([ORDER_NUMBER_TAKEN]);

        field("orderNumber").change("CMD-1002"); // son propre numéro
        await settled();
        expect(field("orderNumber").snapshot.errors).toEqual([]);
    });

    it("B52 — le prochain numéro est demandé au montage ; en cas d'erreur, repli silencieux sur la saisie", async () => {
        const { field, settled } = setup({ autoNumbering: true }, { fail: (op) => op === "nextOrderNumber" });
        await settled();
        expect(field("orderNumber").snapshot.value).toBeUndefined();
        expect(field("orderNumber").hasFlag("locked")).toBe(false);
        field("orderNumber").change("CMD-2999");
        expect(field("orderNumber").snapshot.value).toBe("CMD-2999");
    });

    it("B53 — 🐛 une liste en erreur repasse au repos, et un nouveau montage réessaie", async () => {
        const { field, settled } = setup({}, { fail: (op) => op === "listBrands" });
        await settled();
        expect(field("brand").hasFlag("loading")).toBe(false);
        expect(field("brand").hasFlag("locked")).toBe(false);
        expect(field("brand").snapshot.options).toEqual([]);
        field("brand").reset();
        await settled();
        expect(apiCalls("listBrands")).toBe(2);
    });

    it("B54 — les listes sont chargées une fois au montage", async () => {
        const { field, settled } = setup();
        await settled();
        field("plate").change("AB123CD");
        field("deliveryCountry").change("FR");
        await settled();
        expect(apiCalls("listBrands")).toBe(1);
        expect(apiCalls("listOptionPacks")).toBe(1);
    });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("Validation", () => {
    it("B55 — la validité est un verdict du formulaire, et chaque champ porte le sien", async () => {
        const { form, fillValid, field } = setup();
        expect(form.snapshot.hasFlag("valid")).toBe(false);
        expect(Object.keys(form.snapshot.errors)).toEqual(
            expect.arrayContaining(["orderNumber", "deliveryCountry", "brand", "model"]),
        );
        await fillValid();
        expect(form.snapshot.hasFlag("valid")).toBe(true);
        expect(field("orderNumber").snapshot.errors).toEqual([]);
    });

    it("B56 — une erreur de format ne s'exprime que sur une valeur non vide", async () => {
        const { field, settled } = setup();
        field("customerEmail").change("nope");
        await settled();
        expect(field("customerEmail").snapshot.errors).toHaveLength(1);
        field("customerEmail").change("");
        await settled();
        expect(field("customerEmail").snapshot.errors).toEqual([]);
    });

    it("B57 — « requis » n'est affiché qu'une fois le champ touché, mais le verdict existe dès le montage", () => {
        const { field } = setup();
        expect(field("deliveryCountry").snapshot.errors).toHaveLength(1);
        expect(field("deliveryCountry").hasFlag("error")).toBe(false);
        field("deliveryCountry").blur();
        expect(field("deliveryCountry").hasFlag("error")).toBe(true);
    });

    it("B58 B59 — un champ à trois états : vide, invalide, normalisé — la normalisation n'est plus dans la valeur", async () => {
        const { form, field, settled } = setup();
        field("customerPhone").change("");
        await settled();
        expect(field("customerPhone").snapshot.errors).toEqual([]);
        field("customerPhone").change("abc");
        await settled();
        expect(field("customerPhone").snapshot.errors).toHaveLength(1);
        field("customerPhone").change("06 12 34 56 78");
        await settled();
        expect(field("customerPhone").snapshot.errors).toEqual([]);
        expect(toVehicleOrderPayload(form).customer.phone).toBe("+33612345678");
    });

    it("B60 B67 — stocké compact, affiché formaté, validé de façon tolérante", async () => {
        const { field, settled } = setup();
        field("deliveryCountry").change("FR");
        field("plate").change(compactPlate("ab-123-cd"));
        await settled();
        expect(field("plate").snapshot.value).toBe("AB123CD");
        expect(formatPlate(field("plate").snapshot.value ?? "")).toBe("AB-123-CD");
        expect(field("plate").snapshot.errors).toEqual([]);
        field("plate").change("AB-123-CD");
        await settled();
        expect(field("plate").snapshot.errors).toEqual([]);
    });

    it("B61 — la clé de contrôle du VIN est réelle, sur un champ facultatif", async () => {
        const { field, settled } = setup();
        for (const vin of ["1HGCM82633A004352", "1M8GDM9AXKP042788"]) {
            field("vin").change(vin);
            await settled();
            expect(field("vin").snapshot.errors).toEqual([]);
        }
        field("vin").change("1HGCM82634A004352");
        await settled();
        expect(field("vin").snapshot.errors).toHaveLength(1);
        field("vin").change("");
        await settled();
        expect(field("vin").snapshot.errors).toEqual([]);
    });

    it.todo("B62 — ⬜ saisie filtrée sur un jeu de caractères : la vue");

    it("B63 — un champ obligatoire masqué ne bloque pas ; visible, il bloque", async () => {
        const { form, field, fillValid } = setup();
        await fillValid();
        expect(form.snapshot.hasFlag("valid")).toBe(true);
        field("role").change("salesManager");
        expect(field("internalNote").hasFlag("invisible")).toBe(false);
        expect(form.snapshot.hasFlag("valid")).toBe(false);
        field("internalNote").change("RAS");
        await until(() => form.snapshot.hasFlag("valid"));
    });

    it("B64 — les règles diffèrent entre création et édition, par le contexte", async () => {
        const create = setup({ mode: "create" });
        create.field("orderNumber").change("CMD-1001");
        await create.settled();
        expect(create.field("orderNumber").snapshot.errors).toEqual([ORDER_NUMBER_TAKEN]);

        const edit = setup({ mode: "edit", orderId: "CMD-1001" });
        edit.field("orderNumber").change("CMD-1001");
        await edit.settled();
        expect(edit.field("orderNumber").snapshot.errors).toEqual([]);
    });

    it("B65 — une référence vers un conseiller inactif bloque, même sur un champ facultatif", async () => {
        const { form, field, fillValid } = setup();
        await fillValid();
        field("advisor").change("a-3");
        await until(() => field("advisor").snapshot.errors.length > 0);
        expect(field("advisor").snapshot.errors).toEqual([ADVISOR_INACTIVE]);
        expect(form.snapshot.hasFlag("valid")).toBe(false);
    });

    it("B65 — un conseiller injoignable : « non vérifié », et la soumission est refusée", async () => {
        const { form, field, fillValid } = setup({}, { fail: (op) => op === "getAdvisor" });
        await fillValid();
        field("advisor").change("a-1");
        await until(() => field("advisor").snapshot.issues.length > 0);
        expect(field("advisor").snapshot.issues.map((issue) => issue.code)).toEqual(["unverified"]);
        expect(await form.submit()).toBe(false);
    });

    it("B66 — 🐛 « requis » n'est pas contourné par `[]`", async () => {
        const form = new FormController<{ tags: string[] }>({ name: "b66-array" });
        const tags = form.field("tags", { required: true });
        tags.mount();
        tags.change([]);
        await until(() => tags.snapshot.errors.length > 0);
        expect(tags.snapshot.errors).toHaveLength(1);
    });

    it.fails("B66 — 🕳️ `{}` compte comme une valeur pour `required` : à une règle de le dire", async () => {
        const form = new FormController<{ extra: Record<string, string> }>({ name: "b66-object" });
        const extra = form.field("extra", { required: true });
        extra.mount();
        extra.change({});
        await wait(20);
        expect(extra.snapshot.errors).toHaveLength(1);
    });

    it("B68 — 🐛 les drapeaux d'erreur sont recalculés à chaque passe", async () => {
        const { field, settled } = setup();
        field("orderNumber").change("nope");
        await settled();
        expect(field("orderNumber").hasFlag("error")).toBe(true);
        field("orderNumber").change("CMD-2999");
        await settled();
        expect(field("orderNumber").hasFlag("error")).toBe(false);
        expect(field("orderNumber").hasFlag("valid")).toBe(true);
    });

    it("B69 — les erreurs serveur sont rattachées au champ, et s'effacent quand il est corrigé", async () => {
        const { form, field, server, fillValid } = setup();
        await fillValid();
        server.orderNumber.set([{ message: "Refusé par le serveur", severity: "error", code: "server" }]);
        await until(() => field("orderNumber").snapshot.errors.length > 0);
        expect(field("orderNumber").snapshot.errors).toEqual(["Refusé par le serveur"]);
        expect(form.snapshot.hasFlag("valid")).toBe(false);

        field("orderNumber").change("CMD-2998");
        await until(() => form.snapshot.hasFlag("valid"));
    });
});

// ═══════════════════════════════════════════════════════════════════════════
describe("Soumission", () => {
    it("B70 — le payload est mis en forme : renommages, ids, `''` → `null`, sans un seul `as`", async () => {
        const { form, field, fillValid } = setup();
        await fillValid();
        field("customerContact").change("");
        field("financing").change(false);
        const payload = toVehicleOrderPayload(form);
        expect(payload.number).toBe("CMD-2999");
        expect(payload.customer.contact).toBeNull();
        expect(payload.delivery.country).toBe("FR");
        expect(payload.vehicle).toMatchObject({ brand: "aurora", model: "aurora-city", gps: false });
        expect(payload.financing).toBeNull();
        expect(payload.advisorId).toBeNull();
    });

    it("B71 — un champ masqué envoie sa valeur tant qu'il est monté", async () => {
        const { form, field, settled } = setup();
        field("dealerSearch").change("d-1");
        await settled();
        field("channel").change("web");
        expect(field("dealerName").hasFlag("invisible")).toBe(true);
        expect(form.values().dealerName).toBe("Garage du Lac");
        expect(toVehicleOrderPayload(form).delivery.dealerCode).toBe("LAC01");
    });

    it("B72 — 🐛 une référence lue sur la mauvaise clé ne compile pas", () => {
        const { form } = setup();
        // @ts-expect-error — `dealerId` n'existe pas dans la carte : la faute de frappe est une erreur de compilation ici.
        expect(form.get("dealerId")).toBeNull();
        expect(form.get("dealership")).not.toBeNull();
    });

    it("B73 — PATCH du seul financement pour le profil restreint du web, PUT complet sinon : du code d'application", async () => {
        const { form, fillValid } = setup({ mode: "edit", channel: "web" });
        await fillValid();
        expect(Object.keys(toVehicleOrderPatch(form))).toEqual(["financing"]);
        expect(Object.keys(toVehicleOrderPayload(form)).length).toBeGreaterThan(2);
    });

    it.todo("B74 — ⬜ après une édition : relecture, toast, cache, navigation");

    it("B75 — 🐛 `await submit()` puis envoi : pas de transition d'état à deviner", async () => {
        const { form, fillValid } = setup();
        await fillValid();
        if (await form.submit()) {
            await saveOrder(toVehicleOrderPayload(form));
        }
        expect(savedOrders()).toHaveLength(1);
        expect(form.snapshot.status).toBe("submitted");
    });

    it("B76 — 🐛 un échec pendant la soumission ne laisse pas le formulaire désactivé", async () => {
        const { form, field, fillValid } = setup();
        await fillValid();
        // Le serveur tombe entre le remplissage et l'envoi.
        configureApi({ fail: () => true });
        field("orderNumber").change("CMD-2998");
        expect(await form.submit()).toBe(false);
        expect(form.snapshot.status).toBe("idle");
        expect(field("plate").hasFlag("locked")).toBe(false);
        expect(field("orderNumber").hasFlag("submitting")).toBe(false);
    });

    it.todo("B77 — ⬜ dialogues de confirmation enchaînés : l'app, entre `submit()` et l'envoi");

    it("B78 — 🐛 une double soumission est refusée", async () => {
        const { form, fillValid } = setup({}, { latency: (op) => (op === "checkOrderNumber" ? 40 : 0) });
        await fillValid();
        const [first, second] = await Promise.all([form.submit(), form.submit()]);
        expect(first).toBe(true);
        expect(second).toBe(false);
    });

    it.todo("B79 — 🕳️ aucun suivi des modifications (`dirty`) : ni dans la source, ni dans slz-form");

    it("B80 — 🐛 une seule source de vérité par champ : deux sections lisent le même contrôleur", async () => {
        const { form, field, settled } = setup();
        const fromSectionA = form.field("plate");
        const fromSectionB = form.get("plate");
        expect(fromSectionA).toBe(fromSectionB);
        field("plate").change("ZZ999ZZ");
        await settled();
        expect(fromSectionA.snapshot.value).toBe("ZZ999ZZ");
        expect(fromSectionB?.snapshot).toBe(fromSectionA.snapshot);
    });
});
