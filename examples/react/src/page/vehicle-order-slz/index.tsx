import { useEffect, useState } from "react";
import { SAMPLE_RECORD } from "@/api/vehicle-order";
import { compactPlate, formatPlate, loadVehicleOrderRecord, type OrderMode } from "@/form/vehicle-order";
import { DebugOverlay } from "@/component/DebugOverlay";
import { ContextBar } from "./ContextBar";
import { Check, Num, Row, Section, Select, Text, WitnessedSection } from "./field";
import { OrderActions } from "./OrderActions";
import { OrderContext, useOrder } from "./OrderContext";
import { OrderDebug } from "./OrderDebug";
import { bindOrder, type BoundOrder } from "./order";

/** Lettres, chiffres et tirets, 9 caractères au plus (B62). */
const plateInput = (typed: string) => compactPlate(typed.replace(/[^A-Za-z0-9-]/g, "").slice(0, 9));

/**
 * Commande de véhicule, **slz-form** : le moteur décide.
 *
 * La vue n'a **aucune règle** : tout est dans `src/vehicle-order`. Ce fichier
 * ne fait que disposer des champs et lire des flags. Création et édition
 * partagent le même JSX — seul le contexte change.
 */
export function VehicleOrderSlzPage() {
    // Un formulaire neuf par mode, comme l'onglet React pur repart de zéro à chaque montage.
    const [order, setOrder] = useState<BoundOrder>(() => bindOrder("create"));
    const mode = order.mode;
    const switchMode = (next: OrderMode) => {
        if (next !== mode) {
            setOrder(bindOrder(next));
        }
    };

    return (
        <OrderContext.Provider value={order}>
            <div className="oform">
                <div className="mode-switch" role="tablist">
                    <button type="button" className={`tab${mode === "create" ? " is-active" : ""}`} onClick={() => switchMode("create")}>
                        <span className="tab__label">Nouvelle commande</span>
                    </button>
                    <button type="button" className={`tab${mode === "edit" ? " is-active" : ""}`} onClick={() => switchMode("edit")}>
                        <span className="tab__label">Modifier CMD-1001</span>
                    </button>
                </div>

                <ContextBar />
                <OrderForm key={mode} />
            </div>
        </OrderContext.Provider>
    );
}

function OrderForm() {
    const { mode } = useOrder();
    const [loaded, setLoaded] = useState(false);
    const isEdit = mode === "edit";

    return (
        <>
            <form className="oform__form" onSubmit={(event) => event.preventDefault()}>
                <Section title="Identification">
                    <Text name="orderNumber" label="N° de commande" placeholder="CMD-0000"
                        hint="CMD-1001 et CMD-1002 existent ; CMD-2001 et CMD-2002 sont des brouillons qui préremplissent le client" />
                    {/* Non monté en édition : il sort du payload avec lui (B12). */}
                    {!isEdit && <Text name="referralCode" label="Code parrainage" hint="Présent en création seulement" />}
                </Section>

                <Section title="Client">
                    <Text name="customerEmail" label="Email" kind="email" />
                    <Row>
                        <Text name="customerPhone" label="Téléphone" kind="tel" placeholder="06 12 34 56 78" />
                        <Text name="customerContact" label="Contact" />
                    </Row>
                </Section>

                <Section title="Livraison">
                    <Row>
                        <Select name="deliveryCountry" label="Pays de livraison" />
                        <Select name="deliveryRegion" label="Région" hint="Rechargée quand le pays change" />
                    </Row>
                    <Row>
                        <Text name="postcode" label="Code postal" hint="Format selon le pays ; vidé quand le pays change" />
                        <Text name="deliveryCity" label="Ville" />
                    </Row>
                    <Text name="plate" label="Plaque" placeholder="AB-123-CD"
                        format={formatPlate} parse={plateInput}
                        hint="Affichée formatée, stockée compacte, saisie filtrée" />
                </Section>

                <WitnessedSection title="Concessionnaire livreur" witness="dealerSearch">
                    <Text name="dealerSearch" label="Recherche par nom" suggest placeholder="ga…"
                        hint="Annuaire externe : 2 caractères minimum, debounce, frappe jamais bloquée" />
                    <Text name="dealerCodeSearch" label="Recherche par code" suggest placeholder="LA…" />
                    <Row>
                        <Text name="dealerName" label="Nom" />
                        <Text name="dealerCode" label="Code" />
                    </Row>
                    <Text name="dealerAddress" label="Adresse" hint="Dérivée, lecture seule" />
                </WitnessedSection>

                <Section title="Véhicule">
                    <Row>
                        <Select name="brand" label="Marque" />
                        <Select name="model" label="Modèle" hint="Verrouillé tant que la marque est vide" />
                    </Row>
                    <Row>
                        <Select name="trim" label="Finition" hint="Par défaut la première ; figée s'il n'y en a qu'une" />
                        <Select name="optionPack" label="Pack d'options" />
                    </Row>
                    <Row>
                        <Check name="gps" label="GPS" hint="Alimenté par le pack" />
                        <Check name="sunroof" label="Toit ouvrant" hint="Alimenté par le pack" />
                    </Row>
                    <Row>
                        <Select name="version" label="Version" />
                        <Text name="category" label="Catégorie" hint="Dérivée de la version" />
                    </Row>
                    <Text name="vin" label="VIN" placeholder="1HGCM82633A004352" hint="Clé de contrôle ISO 3779" />
                </Section>

                <Section title="Équipe">
                    <Text name="advisorSearch" label="Rechercher dans l'équipe" placeholder="a…" hint="Filtre la liste ci-dessous, debouncé" />
                    <Row>
                        <Select name="advisor" label="Conseiller" hint="Liste distante paginée ; Alan est inactif et bloque" />
                        <Select name="dealership" label="Concession de rattachement" hint="Libre en création ; en édition, chef des ventes seulement" />
                    </Row>
                </Section>

                <WitnessedSection title="Financement" witness="financing">
                    <Check name="financing" label="Financement" />
                    <Row>
                        <Num name="monthlyAmount" label="Mensualité" min={0} step={10} hint="Sur le web, reste éditable sans être chef des ventes" />
                        <Select name="currency" label="Devise" hint="Par défaut si vide ; jamais écrasée en édition" />
                    </Row>
                </WitnessedSection>

                <WitnessedSection title="Reprise" witness="tradeIn">
                    <Check name="tradeIn" label="Reprise de l'ancien véhicule" />
                    <Text name="tradeInPlate" label="Plaque reprise" format={formatPlate} parse={plateInput} />
                </WitnessedSection>

                <WitnessedSection title="Interne" witness="internalNote">
                    <Text name="internalNote" label="Note interne" hint="Chef des ventes seulement ; obligatoire quand visible" />
                </WitnessedSection>
            </form>

            {isEdit && <RecordLoader onLoaded={setLoaded} />}
            {(!isEdit || loaded) && <OrderActions />}

            <DebugOverlay title="État du formulaire — commande de véhicule">
                <OrderDebug />
            </DebugOverlay>
        </>
    );
}

/** En édition : l'enregistrement est chargé **après** le montage des champs (B2, B4). */
function RecordLoader({ onLoaded }: { onLoaded: (loaded: boolean) => void }) {
    const { form } = useOrder();
    useEffect(() => {
        const timer = setTimeout(() => {
            loadVehicleOrderRecord(form, SAMPLE_RECORD);
            onLoaded(true);
        }, 400);
        return () => clearTimeout(timer);
    }, [form, onLoaded]);
    return null;
}
