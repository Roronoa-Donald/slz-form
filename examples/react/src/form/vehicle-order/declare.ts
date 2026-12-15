import { DebouncedValidator, ExternalValidator, FormController, lockWhile as lockWhileRaw } from "slz-form";
import {
    checkOrderNumber,
    getDealer,
    listAdvisors,
    listBrands,
    listCurrencies,
    listDealerships,
    listModels,
    listOptionPacks,
    listRegions,
    listTrims,
    listVersions,
    nextOrderNumber,
    searchDealers,
    searchDealersByCode,
} from "@/api/vehicle-order";
import { extraBehaviorsFor } from "./behavior";
import { orderBehaviors } from "./behaviors";
import { DEFAULT_CONTEXT, type VehicleOrderContext, type VehicleOrderFields } from "./fields";
import {
    AdvisorActiveValidator,
    EmailValidator,
    MonthlyAmountValidator,
    OrderNumberValidator,
    PhoneValidator,
    PlateValidator,
    PostcodeValidator,
    VinValidator,
} from "./validator";

export const COUNTRY_OPTIONS = [
    { value: "FR", label: "France" },
    { value: "DE", label: "Allemagne" },
    { value: "ES", label: "Espagne" },
    { value: "CH", label: "Suisse" },
] as const;

export const REQUIRED_MESSAGE = "Champ obligatoire";

/**
 * Les constats que le serveur renvoie à l'envoi (un 422), rattachés au champ
 * qu'ils concernent au lieu d'un toast (B69). Une instance par champ.
 */
export interface ServerIssues {
    readonly orderNumber: ExternalValidator<string>;
    readonly plate: ExternalValidator<string>;
}

export interface VehicleOrder {
    readonly form: FormController<VehicleOrderFields>;
    readonly server: ServerIssues;
}

/**
 * Déclare la commande de véhicule sur un formulaire : les 45 champs, leurs
 * règles et leurs réactions. **Tout le comportement est ici** ; la vue ne fait
 * qu'afficher, et les tests ne font qu'agir.
 *
 * `context` fixe l'état de départ du contexte d'application. Rôle, canal et
 * toggles restent modifiables ensuite par `form.get("role")?.change(...)`,
 * comme tout champ : c'est ce qui les rend réactifs sans rien ajouter au
 * moteur. `mode` fait exception : structurel, il est lu ici une fois.
 */
export function declareVehicleOrder(
    form: FormController<VehicleOrderFields>,
    context: Partial<VehicleOrderContext> = {},
): VehicleOrder {
    const initial: VehicleOrderContext = { ...DEFAULT_CONTEXT, ...context };
    const { lookup, loadOptions, suggest, prefill, lockWhile, hideWhen, watched } = orderBehaviors;
    const { clearOn, copyMeta, lockWhileBusy, loadOptionsThen, readOnly } = extraBehaviorsFor<VehicleOrderFields>();

    // ── contexte : des champs jamais montés ────────────────────────────────
    // Déclarés **avant** les autres, et ça compte : `form.reset()` remet les
    // champs à zéro dans l'ordre de déclaration, et le `prefill` du n° lit le
    // toggle de numérotation par fermeture au moment où il rejoue son montage.
    form.field("mode", { initialValue: initial.mode });
    form.field("channel", { initialValue: initial.channel });
    form.field("role", { initialValue: initial.role });
    form.field("autoNumbering", { initialValue: initial.autoNumbering });
    form.field("tradeInEnabled", { initialValue: initial.tradeInEnabled });
    form.field("delivered", { initialValue: initial.delivered });
    form.field("orderId", { initialValue: initial.orderId });

    // ── behaviors partagés par plusieurs champs ────────────────────────────
    const hiddenOnWeb = hideWhen({ watch: ["channel"], when: ({ channel }) => channel === "web" });
    const hiddenWhenDelivered = hideWhen({
        watch: ["delivered", "role"],
        when: ({ delivered, role }) => delivered === true || role === "trainee",
    });
    const hiddenWithoutTradeIn = hideWhen({
        watch: ["tradeInEnabled"],
        when: ({ tradeInEnabled }) => tradeInEnabled !== true,
    });
    const lockedInEdit = lockWhile({ watch: ["mode"], when: ({ mode }) => mode === "edit" });
    // Le stagiaire ne voit que l'identification, le client et la livraison (B14).
    const hiddenForTrainee = hideWhen({ watch: ["role"], when: ({ role }) => role === "trainee" });
    // Sur le canal web, un profil autre que chef des ventes ne modifie rien en
    // création (B17) ; en édition, seul le financement lui reste ouvert (B18).
    const lockedOnWeb = lockWhile({
        watch: ["channel", "role"],
        when: ({ channel, role }) => channel === "web" && role !== "salesManager",
    });
    const lockedOnWebInCreate = lockWhile({
        watch: ["mode", "channel", "role"],
        when: ({ mode, channel, role }) => mode === "create" && channel === "web" && role !== "salesManager",
    });
    // Une référence libre en création, réservée au chef des ventes en édition (B19).
    const lockedInEditUnlessSalesManager = lockWhile({
        watch: ["mode", "role"],
        when: ({ mode, role }) => mode === "edit" && role !== "salesManager",
    });
    const clearedOnCountryChange = clearOn(["deliveryCountry"]);
    const lockedWhileCheckingOrder = lockWhileBusy("orderNumber");

    const server: ServerIssues = {
        orderNumber: new ExternalValidator<string>(),
        plate: new ExternalValidator<string>(),
    };

    // ── identification ─────────────────────────────────────────────────────
    const orderNumberRules = new OrderNumberValidator();
    form.field("orderNumber", {
        required: true,
        requiredMessage: REQUIRED_MESSAGE,
        validator: [
            // En édition, vérifié à chaque frappe mais une seule fois par salve (B51).
            initial.mode === "edit" ? new DebouncedValidator(orderNumberRules, 300) : orderNumberRules,
            server.orderNumber,
        ],
        behaviors: [
            lockedOnWeb,
            // Numérotation automatique, en création : attribué au montage, repli
            // silencieux sur la saisie si l'appel échoue (B23, B52). `prefill` ne
            // reçoit pas de champ observé : le toggle est lu par fermeture, au
            // montage. En édition le numéro existe : rien n'est demandé — et
            // `reset(value)` rejoue le montage, donc un prefill inconditionnel
            // écraserait le numéro chargé.
            prefill({
                field: "orderNumber",
                fetch: () => (initial.mode === "create" && form.get("autoNumbering")?.snapshot.value === true
                    ? nextOrderNumber()
                    : Promise.resolve(undefined)),
            }),
            // Verrouillé une fois attribué automatiquement, ou en édition sur le
            // web (B23, B24). Si l'attribution échoue, le champ reste libre : c'est
            // le repli sur la saisie (B52). Le `lockWhile` bas niveau, parce que la
            // condition lit aussi la **valeur** du champ, que le typé ne donne pas.
            lockWhileRaw<string>((ctx) => {
                const assigned = initial.mode === "create"
                    && ctx.watched("autoNumbering")?.value === true
                    && ctx.getValue() !== undefined;
                const editedOnWeb = ctx.watched("mode")?.value === "edit" && ctx.watched("channel")?.value === "web";
                return assigned || editedOnWeb;
            }, ["autoNumbering", "mode", "channel"]),
        ],
    });

    // Présent en création seulement : non déclaré en édition, donc hors payload (B12).
    if (initial.mode === "create") {
        form.field("referralCode", { behaviors: [lockedOnWeb] });
    }

    // ── client : prérempli depuis un brouillon retrouvé par son n° (B46, B47) ──
    const customerFrom = (
        field: "customerEmail" | "customerPhone" | "customerContact",
        pick: (customer: { email: string; phone: string; contact: string }) => string,
    ) => lookup({
        field,
        watch: ["orderNumber"],
        debounce: 300,
        fetch: async ({ orderNumber }) => {
            if (!orderNumber) {
                return undefined;
            }
            const mode = form.get("mode")?.snapshot.value ?? "create";
            const orderId = form.get("orderId")?.snapshot.value ?? "";
            const check = await checkOrderNumber(orderNumber, { mode, orderId });
            return check.status === "draft" ? pick(check.customer) : undefined;
        },
    });

    form.field("customerEmail", {
        validator: new EmailValidator(),
        behaviors: [lockedOnWeb, customerFrom("customerEmail", (customer) => customer.email), lockedWhileCheckingOrder],
    });
    form.field("customerPhone", {
        validator: new PhoneValidator(),
        behaviors: [lockedOnWeb, customerFrom("customerPhone", (customer) => customer.phone), lockedWhileCheckingOrder],
    });
    form.field("customerContact", {
        behaviors: [lockedOnWeb, customerFrom("customerContact", (customer) => customer.contact), lockedWhileCheckingOrder],
    });

    // ── livraison ──────────────────────────────────────────────────────────
    form.field("deliveryCountry", {
        required: true,
        requiredMessage: REQUIRED_MESSAGE,
        options: COUNTRY_OPTIONS,
        behaviors: [
            lockedOnWeb,
            // Le pays suit le concessionnaire choisi (B36) ; le reste suit par le
            // graphe. Pas en édition : le verrou (B17) n'arrête que l'utilisateur,
            // un `lookup` écrit quand même, donc la règle le dit aussi.
            lookup({
                field: "deliveryCountry",
                watch: ["dealerSearch", "dealerCodeSearch", "mode"],
                fetch: async ({ dealerSearch, dealerCodeSearch, mode }) => {
                    if (mode === "edit") {
                        return undefined;
                    }
                    const dealer = await getDealer(dealerSearch ?? "") ?? await getDealer(dealerCodeSearch ?? "");
                    return dealer?.country;
                },
            }),
            lockedInEdit, // B17 : le pays ne change plus après la création.
        ],
    });
    form.field("deliveryRegion", {
        behaviors: [lockedOnWeb, loadOptions({
            field: "deliveryRegion",
            watch: ["deliveryCountry"],
            fetch: ({ deliveryCountry }) => listRegions(deliveryCountry ?? ""),
        })],
    });
    form.field("postcode", {
        validator: new PostcodeValidator(),
        behaviors: [lockedOnWeb, clearedOnCountryChange],
    });
    form.field("deliveryCity", { behaviors: [lockedOnWeb, clearedOnCountryChange] });
    form.field("plate", {
        validator: [new PlateValidator(), server.plate],
        behaviors: [lockedOnWeb, clearedOnCountryChange],
    });

    // ── concessionnaire livreur : annuaire externe, 5 champs masqués sur le web (B7, B36–B38) ──
    form.field("dealerSearch", {
        behaviors: [
            lockedOnWeb, hiddenForTrainee,
            hiddenOnWeb,
            suggest({
                field: "dealerSearch",
                debounce: 250,
                fetch: async ({ value }) => {
                    if ((value ?? "").length < 2) {
                        return [];
                    }
                    const dealers = await searchDealers(value ?? "");
                    return dealers.map((dealer) => ({ value: dealer.id, label: dealer.name, meta: dealer }));
                },
            }),
        ],
    });
    form.field("dealerCodeSearch", {
        behaviors: [
            lockedOnWeb, hiddenForTrainee,
            hiddenOnWeb,
            suggest({
                field: "dealerCodeSearch",
                debounce: 250,
                fetch: async ({ value }) => {
                    if ((value ?? "").length < 2) {
                        return [];
                    }
                    const dealers = await searchDealersByCode(value ?? "");
                    return dealers.map((dealer) => ({ value: dealer.id, label: dealer.code, meta: dealer }));
                },
            }),
        ],
    });
    // Deux champs de recherche remplissent le même ensemble : les cibles
    // observent les deux sources (B37). Chaque cible écrit son propre état.
    const dealerField = (
        field: "dealerName" | "dealerCode" | "dealerAddress",
        pick: (dealer: { name: string; code: string; address: string }) => string,
    ) => lookup({
        field,
        watch: ["dealerSearch", "dealerCodeSearch"],
        fetch: async ({ dealerSearch, dealerCodeSearch }) => {
            const dealer = await getDealer(dealerSearch ?? "") ?? await getDealer(dealerCodeSearch ?? "");
            return dealer ? pick(dealer) : undefined;
        },
    });
    form.field("dealerName", { behaviors: [lockedOnWeb, hiddenForTrainee, hiddenOnWeb, dealerField("dealerName", (dealer) => dealer.name)] });
    form.field("dealerCode", { behaviors: [lockedOnWeb, hiddenForTrainee, hiddenOnWeb, dealerField("dealerCode", (dealer) => dealer.code)] });
    form.field("dealerAddress", {
        behaviors: [lockedOnWeb, hiddenForTrainee, hiddenOnWeb, readOnly(), dealerField("dealerAddress", (dealer) => dealer.address)],
    });

    // ── véhicule : marque → modèle → finition (B26, B27, B31, B32) ─────────
    form.field("brand", {
        required: true,
        requiredMessage: REQUIRED_MESSAGE,
        behaviors: [
            lockedOnWeb, hiddenForTrainee,
            loadOptions({ field: "brand", fetch: () => listBrands() }),
        ],
    });
    form.field("model", {
        required: true,
        requiredMessage: REQUIRED_MESSAGE,
        behaviors: [
            lockedOnWeb, hiddenForTrainee,
            loadOptions({ field: "model", watch: ["brand"], fetch: ({ brand }) => listModels(brand ?? "") }),
            lockWhile({ watch: ["brand"], when: ({ brand }) => !brand }),
        ],
    });
    form.field("trim", {
        behaviors: [lockedOnWeb, hiddenForTrainee, loadOptionsThen({
            field: "trim",
            watch: ["model"],
            fetch: (ctx) => listTrims(watched(ctx, "model")?.value ?? ""),
            // Finition par défaut si le champ est vide, et select figé s'il n'y a qu'un choix.
            then: (ctx, options) => {
                const first = options[0];
                if (first !== undefined && ctx.getValue() === undefined) {
                    ctx.setValue(first.value);
                }
                return options.length === 1 ? ctx.state.lock() : ctx.state.unlock();
            },
        })],
    });
    form.field("optionPack", {
        behaviors: [lockedOnWeb, hiddenForTrainee, loadOptions({
            field: "optionPack",
            fetch: async () => {
                const packs = await listOptionPacks();
                return packs.map((pack) => ({ value: pack.id, label: pack.label, meta: pack }));
            },
        })],
    });
    // Le composite alimente deux booléens : chacun observe le pack et écrit chez lui (B34).
    form.field("gps", { behaviors: [lockedOnWeb, hiddenForTrainee, copyMeta("optionPack", (pack) => pack.gps)] });
    form.field("sunroof", { behaviors: [lockedOnWeb, hiddenForTrainee, copyMeta("optionPack", (pack) => pack.sunroof)] });

    // Le select groupé écrit deux valeurs : la version, et sa catégorie dérivée (B35).
    form.field("version", {
        behaviors: [lockedOnWeb, hiddenForTrainee, loadOptions({
            field: "version",
            fetch: async () => {
                const versions = await listVersions();
                return versions.map(({ value, label, category }) => ({ value, label, meta: { category } }));
            },
        })],
    });
    form.field("category", { behaviors: [lockedOnWeb, hiddenForTrainee, copyMeta("version", (version) => version.category)] });
    form.field("vin", { validator: new VinValidator(), behaviors: [lockedOnWeb, hiddenForTrainee] });

    // ── équipe ─────────────────────────────────────────────────────────────
    form.field("advisorSearch", { behaviors: [lockedOnWeb, hiddenForTrainee] });
    form.field("advisor", {
        validator: new AdvisorActiveValidator(),
        behaviors: [lockedOnWeb, hiddenForTrainee, loadOptions({
            field: "advisor",
            watch: ["advisorSearch", "deliveryCountry"],
            debounce: 300,
            resetOnReload: false,
            pending: (state) => state.loading(),
            // La référence courante figure toujours dans la page : son libellé
            // s'affiche en édition sans appel séparé (B44).
            fetch: async ({ advisorSearch, value }) => {
                const advisors = await listAdvisors(advisorSearch ?? "", { includeId: value });
                return advisors.map((advisor) => ({ value: advisor.id, label: advisor.name, meta: advisor }));
            },
        })],
    });
    form.field("dealership", {
        behaviors: [lockedOnWeb, hiddenForTrainee, lockedInEditUnlessSalesManager, loadOptions({
            field: "dealership",
            watch: ["deliveryCountry", "orderId"],
            fetch: ({ deliveryCountry, orderId }) =>
                listDealerships({ country: deliveryCountry ?? "", orderId: orderId ?? "" }),
        })],
    });

    // ── financement : masqué si livrée, ou pour le stagiaire (B11, B14) ───
    form.field("financing", { behaviors: [lockedOnWebInCreate, hiddenWhenDelivered] });
    form.field("monthlyAmount", {
        validator: new MonthlyAmountValidator(),
        behaviors: [lockedOnWebInCreate, hiddenWhenDelivered],
    });
    form.field("currency", {
        behaviors: [
            lockedOnWebInCreate,
            hiddenWhenDelivered,
            // La devise par défaut ne s'applique que si le champ est vide : en
            // édition, la devise enregistrée n'est plus écrasée (B33).
            loadOptionsThen({
                field: "currency",
                watch: ["deliveryCountry"],
                fetch: (ctx) => listCurrencies(watched(ctx, "deliveryCountry")?.value ?? ""),
                then: (ctx, options) => {
                    const first = options[0];
                    if (first !== undefined && ctx.getValue() === undefined) {
                        ctx.setValue(first.value);
                    }
                    return ctx.state.unlock();
                },
            }),
        ],
    });

    // ── reprise : derrière un feature toggle (B10) ─────────────────────────
    form.field("tradeIn", { behaviors: [lockedOnWeb, hiddenForTrainee, hiddenWithoutTradeIn] });
    form.field("tradeInPlate", {
        validator: new PlateValidator(),
        behaviors: [lockedOnWeb, hiddenForTrainee, hiddenWithoutTradeIn, lockWhile({ watch: ["tradeIn"], when: ({ tradeIn }) => tradeIn !== true })],
    });

    // ── interne : visible avec la permission seulement (B9, B63) ──────────
    form.field("internalNote", {
        required: true,
        requiredMessage: REQUIRED_MESSAGE,
        behaviors: [lockedOnWeb, hideWhen({ watch: ["role"], when: ({ role }) => role !== "salesManager" })],
    });

    return { form, server };
}
