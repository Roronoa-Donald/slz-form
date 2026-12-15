import { lockWhile as lockWhileRaw, type BehaviorContext, type FieldNameOf, type IBehavior } from "slz-form";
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
import { COUNTRY_OPTIONS, extraBehaviorsFor, orderBehaviors, type VehicleOrderFields } from "@/form/vehicle-order";
import { form } from "./form";

/**
 * Les réactions de la commande, nommées : la vue les pose sur ses champs par
 * `behaviors={[…]}`. Chacune observe les champs qu'elle déclare et n'écrit que
 * chez le champ qui la porte.
 */

const { lookup, loadOptions, suggest, lockWhile, hideWhen, watched } = orderBehaviors;
const { clearOn, copyMeta, lockWhileBusy, loadOptionsThen, readOnly } = extraBehaviorsFor<VehicleOrderFields>();

type Name = FieldNameOf<VehicleOrderFields>;

/** Le contexte, lu au moment où une réaction rejoue : mode, numérotation, id de la commande. */
const context = <K extends Name>(name: K) => form.get(name)?.snapshot.value;

// ── visibilité ────────────────────────────────────────────────────────────
export const hiddenOnWeb = hideWhen({ watch: ["channel"], when: ({ channel }) => channel === "web" });
/** Le stagiaire ne voit que l'identification, le client et la livraison (B14). */
export const hiddenForTrainee = hideWhen({ watch: ["role"], when: ({ role }) => role === "trainee" });
export const hiddenWhenDelivered = hideWhen({
    watch: ["delivered", "role"],
    when: ({ delivered, role }) => delivered === true || role === "trainee",
});
export const hiddenWithoutTradeIn = hideWhen({
    watch: ["tradeInEnabled"],
    when: ({ tradeInEnabled }) => tradeInEnabled !== true,
});
export const hiddenUnlessSalesManager = hideWhen({ watch: ["role"], when: ({ role }) => role !== "salesManager" });

// ── verrous ───────────────────────────────────────────────────────────────
/** Le pays de livraison est fixé à la création. */
export const lockedInEdit = lockWhile({ watch: ["mode"], when: ({ mode }) => mode === "edit" });
/** Sur le canal web, un profil autre que chef des ventes ne modifie rien en création (B17), rien sauf le financement en édition (B18). */
export const lockedOnWeb = lockWhile({
    watch: ["channel", "role"],
    when: ({ channel, role }) => channel === "web" && role !== "salesManager",
});
export const lockedOnWebInCreate = lockWhile({
    watch: ["mode", "channel", "role"],
    when: ({ mode, channel, role }) => mode === "create" && channel === "web" && role !== "salesManager",
});
/** La concession de rattachement : libre en création, chef des ventes seulement en édition (B19). */
export const lockedInEditUnlessSalesManager = lockWhile({
    watch: ["mode", "role"],
    when: ({ mode, role }) => mode === "edit" && role !== "salesManager",
});
export const lockedWithoutBrand = lockWhile({ watch: ["brand"], when: ({ brand }) => !brand });
export const lockedWithoutTradeIn = lockWhile({ watch: ["tradeIn"], when: ({ tradeIn }) => tradeIn !== true });
/** Les champs du client sont figés pendant la vérification du n°, qui peut les préremplir (B22). */
export const lockedWhileCheckingOrder = lockWhileBusy("orderNumber");
export const derived = readOnly();

// ── pays ──────────────────────────────────────────────────────────────────
/** La seule liste statique du formulaire, posée comme les autres : par une réaction. */
export const countryOptions = loadOptions({ field: "deliveryCountry", fetch: () => Promise.resolve(COUNTRY_OPTIONS) });
export const clearedOnCountryChange = clearOn(["deliveryCountry"]);
export const regionOptions = loadOptions({
    field: "deliveryRegion",
    watch: ["deliveryCountry"],
    fetch: ({ deliveryCountry }) => listRegions(deliveryCountry ?? ""),
});

// ── n° de commande ────────────────────────────────────────────────────────
/**
 * Numérotation automatique, en création : attribué au montage, verrouillé
 * pendant l'appel, repli silencieux sur la saisie si l'appel échoue (B23, B52).
 * Le mode et le toggle sont lus quand le montage rejoue, et le mode est relu
 * après l'appel : une ouverture en édition pendant l'attente ne pose rien. En
 * édition le numéro existe, rien n'est demandé, et `reset(valeur)` ne
 * l'écrase pas. Écrit à la main parce que `prefill` ne relit pas le contexte
 * après son appel.
 */
export const orderNumberAssigned: IBehavior<string> = {
    onMount: async (ctx: BehaviorContext<string>) => {
        if (context("mode") !== "create" || context("autoNumbering") !== true || ctx.getValue() !== undefined) {
            return ctx.state.idle().unlock();
        }
        ctx.push(ctx.state.loading().lock());
        try {
            const number = await nextOrderNumber();
            if (!ctx.signal.aborted && context("mode") === "create" && ctx.getValue() === undefined) {
                ctx.setValue(number);
            }
        } catch {
            // Le champ reste libre : un numéro non attribué n'est pas une erreur de validation.
        }
        return ctx.state.idle().unlock();
    },
};
const ORDER_NUMBER_LOCK_WATCH: readonly Name[] = ["autoNumbering", "mode", "channel"];
/**
 * Verrouillé une fois attribué automatiquement, ou en édition sur le web (B23,
 * B24). Si l'attribution échoue, le champ reste libre (B52). Le `lockWhile`
 * bas niveau, parce que la condition lit aussi la **valeur** du champ.
 */
export const orderNumberLocked: IBehavior<string> = lockWhileRaw<string>((ctx) => {
    const assigned = watched(ctx, "mode")?.value === "create"
        && watched(ctx, "autoNumbering")?.value === true
        && ctx.getValue() !== undefined;
    const editedOnWeb = watched(ctx, "mode")?.value === "edit" && watched(ctx, "channel")?.value === "web";
    return assigned || editedOnWeb;
}, ORDER_NUMBER_LOCK_WATCH);

// ── client : prérempli depuis un brouillon retrouvé par son n° (B46, B47) ──
type CustomerField = "customerEmail" | "customerPhone" | "customerContact";
const customerFromDraft = (
    field: CustomerField,
    pick: (customer: { email: string; phone: string; contact: string }) => string,
) => lookup({
    field,
    watch: ["orderNumber"],
    debounce: 300,
    fetch: async ({ orderNumber }) => {
        if (!orderNumber) {
            return undefined;
        }
        const check = await checkOrderNumber(orderNumber, { mode: context("mode") ?? "create", orderId: context("orderId") ?? "" });
        return check.status === "draft" ? pick(check.customer) : undefined;
    },
});
export const customerEmailFromDraft = customerFromDraft("customerEmail", (customer) => customer.email);
export const customerPhoneFromDraft = customerFromDraft("customerPhone", (customer) => customer.phone);
export const customerContactFromDraft = customerFromDraft("customerContact", (customer) => customer.contact);

// ── concessionnaire livreur : annuaire externe (B36–B39) ──────────────────
export const dealerSuggestions = suggest({
    field: "dealerSearch",
    debounce: 250,
    fetch: async ({ value }) => {
        if ((value ?? "").length < 2) {
            return [];
        }
        const dealers = await searchDealers(value ?? "");
        return dealers.map((dealer) => ({ value: dealer.id, label: dealer.name, meta: dealer }));
    },
});
export const dealerCodeSuggestions = suggest({
    field: "dealerCodeSearch",
    debounce: 250,
    fetch: async ({ value }) => {
        if ((value ?? "").length < 2) {
            return [];
        }
        const dealers = await searchDealersByCode(value ?? "");
        return dealers.map((dealer) => ({ value: dealer.id, label: dealer.code, meta: dealer }));
    },
});

type DealerSource = "dealerSearch" | "dealerCodeSearch";
const DEALER_SOURCES: readonly DealerSource[] = ["dealerSearch", "dealerCodeSearch"];
type DealerTarget = "dealerName" | "dealerCode" | "dealerAddress";
/**
 * Deux recherches remplissent le même ensemble (B37) : une réaction par
 * source, qui ne lit que la sienne. La dernière recherche modifiée gagne, et
 * un choix par code après un choix par nom remplace bien le concessionnaire.
 */
const dealerFrom = (field: DealerTarget, pick: (dealer: { name: string; code: string; address: string }) => string) =>
    DEALER_SOURCES.map((source) => lookup({
        field,
        watch: [source],
        debounce: 250,
        fetch: async (values) => {
            const id = values[source];
            const dealer = id ? await getDealer(id) : undefined;
            return dealer ? pick(dealer) : undefined;
        },
    }));
export const dealerNameFromSearches = dealerFrom("dealerName", (dealer) => dealer.name);
export const dealerCodeFromSearches = dealerFrom("dealerCode", (dealer) => dealer.code);
export const dealerAddressFromSearches = dealerFrom("dealerAddress", (dealer) => dealer.address);
/**
 * Le pays suit le concessionnaire choisi (B36) ; le reste suit par le graphe.
 * Pas en édition : le verrou n'arrête que l'utilisateur, un `lookup` écrit
 * quand même, donc la règle le dit aussi.
 */
export const countryFromDealers = DEALER_SOURCES.map((source) => lookup({
    field: "deliveryCountry",
    watch: [source, "mode"],
    debounce: 250,
    fetch: async (values) => {
        if (values.mode === "edit") {
            return undefined;
        }
        const id = values[source];
        const dealer = id ? await getDealer(id) : undefined;
        return dealer?.country;
    },
}));

// ── véhicule : marque → modèle → finition (B26, B27, B31, B32) ────────────
export const brandOptions = loadOptions({ field: "brand", fetch: () => listBrands() });
export const modelOptions = loadOptions({ field: "model", watch: ["brand"], fetch: ({ brand }) => listModels(brand ?? "") });
/** Finition par défaut si le champ est vide, et select figé s'il n'y a qu'un choix. */
export const trimOptions = loadOptionsThen({
    field: "trim",
    watch: ["model"],
    fetch: (ctx) => listTrims(watched(ctx, "model")?.value ?? ""),
    then: (ctx, options) => {
        const first = options[0];
        if (first !== undefined && ctx.getValue() === undefined) {
            ctx.setValue(first.value);
        }
        return options.length === 1 ? ctx.state.lock() : ctx.state.unlock();
    },
});
export const packOptions = loadOptions({
    field: "optionPack",
    fetch: async () => {
        const packs = await listOptionPacks();
        return packs.map((pack) => ({ value: pack.id, label: pack.label, meta: pack }));
    },
});
/** Le composite alimente deux booléens : chacun observe le pack et écrit chez lui (B34). */
export const gpsFromPack = copyMeta("optionPack", (pack) => pack.gps);
export const sunroofFromPack = copyMeta("optionPack", (pack) => pack.sunroof);
/** Le select groupé écrit deux valeurs : la version, et sa catégorie dérivée (B35). */
export const versionOptions = loadOptions({
    field: "version",
    fetch: async () => {
        const versions = await listVersions();
        return versions.map(({ value, label, category }) => ({ value, label, meta: { category } }));
    },
});
export const categoryFromVersion = copyMeta("version", (version) => version.category);

// ── équipe ────────────────────────────────────────────────────────────────
/** Liste distante paginée, utilisable pendant le chargement ; la référence courante y figure toujours (B42, B44). */
export const advisorOptions = loadOptions({
    field: "advisor",
    watch: ["advisorSearch", "deliveryCountry"],
    debounce: 300,
    resetOnReload: false,
    pending: (state) => state.loading(),
    fetch: async ({ advisorSearch, value }) => {
        const advisors = await listAdvisors(advisorSearch ?? "", { includeId: value });
        return advisors.map((advisor) => ({ value: advisor.id, label: advisor.name, meta: advisor }));
    },
});
/** La concession ouverte par la commande en cours n'est pas éligible (B43). */
export const dealershipOptions = loadOptions({
    field: "dealership",
    watch: ["deliveryCountry", "orderId"],
    fetch: ({ deliveryCountry, orderId }) => listDealerships({ country: deliveryCountry ?? "", orderId: orderId ?? "" }),
});

// ── financement ───────────────────────────────────────────────────────────
/** La devise par défaut ne s'applique que si le champ est vide : en édition, la devise enregistrée n'est pas écrasée (B33). */
export const currencyOptions = loadOptionsThen({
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
});
