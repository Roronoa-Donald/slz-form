import { useEffect, useState } from "react";
import { apiCalls, configureApi, demoLatency, SAMPLE_RECORD, saveOrder } from "@/api/vehicle-order";
import { isChannel, isRole, type OrderMode } from "@/form/vehicle-order/fields";
import { compactPlate, formatPlate } from "@/form/vehicle-order/format";
import { DebugOverlay } from "@/component/DebugOverlay";
import { countRender } from "@/component/renderCounter";
import { Check, Num, Row, Section, Select, Text } from "./field";
import { toPatch, toPayload } from "./payload";
import { useVehicleOrder, type VehicleOrderHook } from "./useVehicleOrder";

/** Lettres, chiffres et tirets, 9 caractères au plus (B62). */
const plateInput = (typed: string) => compactPlate(typed.replace(/[^A-Za-z0-9-]/g, "").slice(0, 9));

/** La même API simulée, mêmes latences, que l'onglet slz-form. */
configureApi({ latency: demoLatency });

/**
 * Commande de véhicule, **React pur** : `useState` et des gestionnaires, sans
 * moteur. Même formulaire, même balisage, même API que l'onglet slz-form.
 * Toute la logique est dans `useVehicleOrder` ; ce fichier dispose les champs
 * et lit des booléens.
 */
export function VehicleOrderReactPage() {
    const [mode, setMode] = useState<OrderMode>("create");

    return (
        <div className="oform">
            <div className="mode-switch" role="tablist">
                <button type="button" className={`tab${mode === "create" ? " is-active" : ""}`} onClick={() => setMode("create")}>
                    <span className="tab__label">Nouvelle commande</span>
                </button>
                <button type="button" className={`tab${mode === "edit" ? " is-active" : ""}`} onClick={() => setMode("edit")}>
                    <span className="tab__label">Modifier CMD-1001</span>
                </button>
            </div>

            <OrderForm key={mode} mode={mode} />
        </div>
    );
}

function OrderForm({ mode }: { mode: OrderMode }) {
    const order = useVehicleOrder(mode);
    const { field, context, setContext, loadRecord } = order;
    const [loaded, setLoaded] = useState(false);
    const isEdit = mode === "edit";

    // En édition : l'enregistrement est chargé **après** le montage des champs (B2, B4).
    useEffect(() => {
        if (!isEdit) {
            return;
        }
        const timer = setTimeout(() => {
            loadRecord(SAMPLE_RECORD);
            setLoaded(true);
        }, 400);
        return () => clearTimeout(timer);
    }, [isEdit, loadRecord]);

    return (
        <>
            <div className="context-bar">
                <label>
                    Rôle
                    <select value={context.role} onChange={(event) => {
                        if (isRole(event.target.value)) {
                            setContext({ role: event.target.value });
                        }
                    }}>
                        <option value="seller">Vendeur</option>
                        <option value="salesManager">Chef des ventes</option>
                        <option value="trainee">Stagiaire</option>
                    </select>
                </label>
                <label>
                    Canal
                    <select value={context.channel} onChange={(event) => {
                        if (isChannel(event.target.value)) {
                            setContext({ channel: event.target.value });
                        }
                    }}>
                        <option value="dealer">Concession</option>
                        <option value="web">Web</option>
                    </select>
                </label>
                <label>
                    <input type="checkbox" checked={context.autoNumbering}
                        onChange={(event) => setContext({ autoNumbering: event.target.checked })} />
                    Numérotation auto
                </label>
                <label>
                    <input type="checkbox" checked={context.tradeInEnabled}
                        onChange={(event) => setContext({ tradeInEnabled: event.target.checked })} />
                    Toggle « reprise »
                </label>
                {isEdit && (
                    <label>
                        <input type="checkbox" checked={context.delivered}
                            onChange={(event) => setContext({ delivered: event.target.checked })} />
                        Commande livrée
                    </label>
                )}
            </div>

            <form className="oform__form" onSubmit={(event) => event.preventDefault()}>
                <Section title="Identification">
                    <Text mode={mode} name="orderNumber" label="N° de commande" placeholder="CMD-0000" field={field("orderNumber")}
                        hint="CMD-1001 et CMD-1002 existent ; CMD-2001 et CMD-2002 sont des brouillons qui préremplissent le client" />
                    {!isEdit && <Text mode={mode} name="referralCode" label="Code parrainage" hint="Présent en création seulement" field={field("referralCode")} />}
                </Section>

                <Section title="Client">
                    <Text mode={mode} name="customerEmail" label="Email" kind="email" field={field("customerEmail")} />
                    <Row>
                        <Text mode={mode} name="customerPhone" label="Téléphone" kind="tel" placeholder="06 12 34 56 78" field={field("customerPhone")} />
                        <Text mode={mode} name="customerContact" label="Contact" field={field("customerContact")} />
                    </Row>
                </Section>

                <Section title="Livraison">
                    <Row>
                        <Select mode={mode} name="deliveryCountry" label="Pays de livraison" field={field("deliveryCountry")} />
                        <Select mode={mode} name="deliveryRegion" label="Région" hint="Rechargée quand le pays change" field={field("deliveryRegion")} />
                    </Row>
                    <Row>
                        <Text mode={mode} name="postcode" label="Code postal" hint="Format selon le pays ; vidé quand le pays change" field={field("postcode")} />
                        <Text mode={mode} name="deliveryCity" label="Ville" field={field("deliveryCity")} />
                    </Row>
                    <Text mode={mode} name="plate" label="Plaque" placeholder="AB-123-CD" field={field("plate")}
                        format={formatPlate} parse={plateInput}
                        hint="Affichée formatée, stockée compacte, saisie filtrée" />
                </Section>

                <Section title="Concessionnaire livreur" hidden={field("dealerSearch").hidden}>
                    <Text mode={mode} name="dealerSearch" label="Recherche par nom" suggest placeholder="ga…" field={field("dealerSearch")}
                        hint="Annuaire externe : 2 caractères minimum, debounce, frappe jamais bloquée" />
                    <Text mode={mode} name="dealerCodeSearch" label="Recherche par code" suggest placeholder="LA…" field={field("dealerCodeSearch")} />
                    <Row>
                        <Text mode={mode} name="dealerName" label="Nom" field={field("dealerName")} />
                        <Text mode={mode} name="dealerCode" label="Code" field={field("dealerCode")} />
                    </Row>
                    <Text mode={mode} name="dealerAddress" label="Adresse" hint="Dérivée, lecture seule" field={field("dealerAddress")} />
                </Section>

                <Section title="Véhicule">
                    <Row>
                        <Select mode={mode} name="brand" label="Marque" field={field("brand")} />
                        <Select mode={mode} name="model" label="Modèle" hint="Verrouillé tant que la marque est vide" field={field("model")} />
                    </Row>
                    <Row>
                        <Select mode={mode} name="trim" label="Finition" hint="Par défaut la première ; figée s'il n'y en a qu'une" field={field("trim")} />
                        <Select mode={mode} name="optionPack" label="Pack d'options" field={field("optionPack")} />
                    </Row>
                    <Row>
                        <Check mode={mode} name="gps" label="GPS" hint="Alimenté par le pack" field={field("gps")} />
                        <Check mode={mode} name="sunroof" label="Toit ouvrant" hint="Alimenté par le pack" field={field("sunroof")} />
                    </Row>
                    <Row>
                        <Select mode={mode} name="version" label="Version" field={field("version")} />
                        <Text mode={mode} name="category" label="Catégorie" hint="Dérivée de la version" field={field("category")} />
                    </Row>
                    <Text mode={mode} name="vin" label="VIN" placeholder="1HGCM82633A004352" hint="Clé de contrôle ISO 3779" field={field("vin")} />
                </Section>

                <Section title="Équipe">
                    <Text mode={mode} name="advisorSearch" label="Rechercher dans l'équipe" placeholder="a…" hint="Filtre la liste ci-dessous, debouncé" field={field("advisorSearch")} />
                    <Row>
                        <Select mode={mode} name="advisor" label="Conseiller" hint="Liste distante paginée ; Alan est inactif et bloque" field={field("advisor")} />
                        <Select mode={mode} name="dealership" label="Concession de rattachement" hint="Libre en création ; en édition, chef des ventes seulement" field={field("dealership")} />
                    </Row>
                </Section>

                <Section title="Financement" hidden={field("financing").hidden}>
                    <Check mode={mode} name="financing" label="Financement" field={field("financing")} />
                    <Row>
                        <Num mode={mode} name="monthlyAmount" label="Mensualité" min={0} step={10} hint="Sur le web, reste éditable sans être chef des ventes" field={field("monthlyAmount")} />
                        <Select mode={mode} name="currency" label="Devise" hint="Par défaut si vide ; jamais écrasée en édition" field={field("currency")} />
                    </Row>
                </Section>

                <Section title="Reprise" hidden={field("tradeIn").hidden}>
                    <Check mode={mode} name="tradeIn" label="Reprise de l'ancien véhicule" field={field("tradeIn")} />
                    <Text mode={mode} name="tradeInPlate" label="Plaque reprise" format={formatPlate} parse={plateInput} field={field("tradeInPlate")} />
                </Section>

                <Section title="Interne" hidden={field("internalNote").hidden}>
                    <Text mode={mode} name="internalNote" label="Note interne" hint="Chef des ventes seulement ; obligatoire quand visible" field={field("internalNote")} />
                </Section>
            </form>

            {(!isEdit || loaded) && <OrderActions order={order} />}

            <DebugOverlay title="État du formulaire — React pur">
                <OrderDebug order={order} />
            </DebugOverlay>
        </>
    );
}

/**
 * `await submit()` puis envoi, comme en face. Sur le web, en édition, un profil
 * autre que chef des ventes n'envoie que le financement, en PATCH ; les autres
 * envoient tout, en PUT (B73). Le stagiaire n'a pas de bouton : un texte le dit (B14).
 */
const NO_RIGHTS_MESSAGE = "Vous n'avez pas les droits pour enregistrer cette commande.";

function OrderActions({ order }: { order: VehicleOrderHook }) {
    const { mode, context, status, valid, anyLoading, submit, current, release, reset, rejectFromServer } = order;
    const [message, setMessage] = useState<string | null>(null);
    const renders = countRender(`react:${mode}:actions`);

    const send = async () => {
        setMessage(null);
        if (!(await submit())) {
            setMessage("Refusé : des champs sont invalides ou une vérification a échoué.");
            return;
        }
        // Relu après l'`await` : ce que les différés ont écrit pendant la soumission en fait partie (B40).
        const fresh = current();
        try {
            const restricted = mode === "edit" && fresh.context.channel === "web" && fresh.context.role !== "salesManager";
            const payload = restricted ? toPatch(fresh.values, mode) : toPayload(fresh.values, mode);
            const saved = await saveOrder(payload);
            setMessage(`Enregistré (${saved.id}) : ${JSON.stringify(payload).slice(0, 160)}…`);
        } catch {
            release(); // B76
            setMessage("L'envoi a échoué : le formulaire reste éditable.");
        }
    };

    return (
        <div className="actions">
            <span className={`chip chip--${valid ? "valid" : "error"}`}>{valid ? "valide" : "incomplet"}</span>
            {anyLoading && <span className="chip chip--loading">en vol</span>}
            {context.role === "trainee" ? (
                <p className="actions__notice">{NO_RIGHTS_MESSAGE}</p>
            ) : (
                <button type="button" onClick={() => void send()} disabled={status === "submitting"}>
                    {status === "submitting" ? "Envoi…" : mode === "create" ? "Créer la commande" : "Enregistrer"}
                </button>
            )}
            <button type="button" className="ghost" onClick={reset}>Réinitialiser</button>
            <button type="button" className="ghost" onClick={() => {
                rejectFromServer("Refusé par le serveur (422)");
                setMessage("Le serveur a répondu 422 : l'erreur est posée sur le champ.");
            }}>
                Simuler un 422
            </button>
            <span className="chip chip--renders" title="rendus de cette barre">↻ {renders}</span>
            {message && <p className="actions__message">{message}</p>}
        </div>
    );
}

function display(value: unknown): string {
    return value === undefined ? "—" : JSON.stringify(value);
}

/** L'inspecteur : il n'y a pas de snapshot, il recoupe trois états. */
function OrderDebug({ order }: { order: VehicleOrderHook }) {
    const { values, context, mounted, verdicts, hidden, status, valid } = order;
    const contextRows = Object.entries(context).filter(([name]) => name !== "mode");

    return (
        <>
            <div className="debug__status">
                <span className="chip">{status}</span>
                <span className={`chip chip--${valid ? "valid" : "error"}`}>{valid ? "valide" : "incomplet"}</span>
                <span className="chip">{mounted.length} champs</span>
                <span className="chip" data-testid="api-calls">
                    API : {apiCalls("checkOrderNumber")} n° · {apiCalls("searchDealers")} annuaire · {apiCalls("listAdvisors")} conseillers
                </span>
            </div>

            <table className="debug__table">
                <tbody>
                    {contextRows.map(([name, value]) => (
                        <tr key={name} className="is-context">
                            <td>⚙ {name}</td>
                            <td><code>{display(value)}</code></td>
                            <td />
                            <td />
                        </tr>
                    ))}
                    {mounted.map((name) => (
                        <tr key={name} className={hidden(name) ? "is-unmounted" : ""}>
                            <td>{name}</td>
                            <td><code>{display(values[name])}</code></td>
                            <td><span className={`chip chip--${verdicts[name]?.verdict ?? "valid"}`}>{verdicts[name]?.verdict}</span></td>
                            <td className="debug__errors">{verdicts[name]?.message ?? ""}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
