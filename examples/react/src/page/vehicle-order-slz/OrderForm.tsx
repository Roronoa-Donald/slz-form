import { useLayoutEffect, useReducer } from "react";
import { DebugOverlay } from "@/component/DebugOverlay";
import { compactPlate, formatPlate, type OrderMode, type VehicleOrderRecord } from "@/form/vehicle-order";
import {
    advisorOptions,
    brandOptions,
    categoryFromVersion,
    clearedOnCountryChange,
    countryFromDealers,
    countryOptions,
    currencyOptions,
    customerContactFromDraft,
    customerEmailFromDraft,
    customerPhoneFromDraft,
    dealerAddressFromSearches,
    dealerCodeFromSearches,
    dealerCodeSuggestions,
    dealerNameFromSearches,
    dealershipOptions,
    dealerSuggestions,
    derived,
    gpsFromPack,
    hiddenForTrainee,
    hiddenOnWeb,
    hiddenUnlessSalesManager,
    hiddenWhenDelivered,
    hiddenWithoutTradeIn,
    lockedInEdit,
    lockedInEditUnlessSalesManager,
    lockedOnWeb,
    lockedOnWebInCreate,
    lockedWhileCheckingOrder,
    lockedWithoutBrand,
    lockedWithoutTradeIn,
    modelOptions,
    orderNumberAssigned,
    orderNumberLocked,
    packOptions,
    regionOptions,
    sunroofFromPack,
    trimOptions,
    versionOptions,
} from "./behaviors";
import { ContextBar } from "./ContextBar";
import { CheckField, NumberField, Row, Section, SelectField, TextField, WitnessedSection } from "./field";
import { openOrder, orderMode, server } from "./form";
import { OrderActions } from "./OrderActions";
import { OrderDebug } from "./OrderDebug";
import {
    advisorRules,
    emailRules,
    monthlyAmountRules,
    orderNumberRules,
    phoneRules,
    plateRules,
    postcodeRules,
    tradeInPlateRules,
    vinRules,
} from "./validators";

/** Lettres, chiffres et tirets, 9 caractères au plus (B62). */
const plateInput = (typed: string) => compactPlate(typed.replace(/[^A-Za-z0-9-]/g, "").slice(0, 9));

/**
 * Le formulaire, champ par champ : chaque composant déclare son champ avec ses
 * règles et ses réactions, là où il est rendu. Rien d'autre ne décrit la
 * commande. Le même JSX sert à la création et à l'édition ; seul le contexte
 * change, et un champ existe en création seulement (B12).
 */
export function OrderForm({ mode, record }: { mode: OrderMode; record?: VehicleOrderRecord }) {
    // Les champs se sont déclarés en rendant ; avant qu'ils se montent, le
    // formulaire est ouvert et l'enregistrement posé : leurs réactions rejouent
    // sur des valeurs déjà là (B4). Ils ont rendu l'état d'avant, et leur
    // souscription ne relit le formulaire qu'après la peinture : la page écoute
    // donc le mode **avant** d'ouvrir, et l'ouverture, qui le change, la fait
    // re-rendre dans le même tour, avant la peinture. Voir « impossible de
    // semer des valeurs avant déclaration ».
    const [, rerender] = useReducer((count: number) => count + 1, 0);
    useLayoutEffect(() => orderMode.listen(rerender), []);
    useLayoutEffect(() => {
        openOrder(mode, record);
    }, [mode, record]);
    const isEdit = mode === "edit";

    return (
        <>
            <ContextBar mode={mode} />

            <form className="oform__form" onSubmit={(event) => event.preventDefault()}>
                <Section title="Identification">
                    <TextField name="orderNumber" label="N° de commande" placeholder="CMD-0000" required
                        validator={[orderNumberRules, server.orderNumber]}
                        behaviors={[lockedOnWeb, orderNumberAssigned, orderNumberLocked]}
                        hint="CMD-1001 et CMD-1002 existent ; CMD-2001 et CMD-2002 sont des brouillons qui préremplissent le client" />
                    {!isEdit && (
                        <TextField name="referralCode" label="Code parrainage" hint="Présent en création seulement"
                            behaviors={[lockedOnWeb]} />
                    )}
                </Section>

                <Section title="Client">
                    <TextField name="customerEmail" label="Email" kind="email" validator={emailRules}
                        behaviors={[lockedOnWeb, customerEmailFromDraft, lockedWhileCheckingOrder]} />
                    <Row>
                        <TextField name="customerPhone" label="Téléphone" kind="tel" placeholder="06 12 34 56 78" validator={phoneRules}
                            behaviors={[lockedOnWeb, customerPhoneFromDraft, lockedWhileCheckingOrder]} />
                        <TextField name="customerContact" label="Contact"
                            behaviors={[lockedOnWeb, customerContactFromDraft, lockedWhileCheckingOrder]} />
                    </Row>
                </Section>

                <Section title="Livraison">
                    <Row>
                        <SelectField name="deliveryCountry" label="Pays de livraison" required
                            behaviors={[lockedOnWeb, countryOptions, ...countryFromDealers, lockedInEdit]} />
                        <SelectField name="deliveryRegion" label="Région" hint="Rechargée quand le pays change"
                            behaviors={[lockedOnWeb, regionOptions]} />
                    </Row>
                    <Row>
                        <TextField name="postcode" label="Code postal" hint="Format selon le pays ; vidé quand le pays change"
                            validator={postcodeRules} behaviors={[lockedOnWeb, clearedOnCountryChange]} />
                        <TextField name="deliveryCity" label="Ville" behaviors={[lockedOnWeb, clearedOnCountryChange]} />
                    </Row>
                    <TextField name="plate" label="Plaque" placeholder="AB-123-CD"
                        format={formatPlate} parse={plateInput}
                        validator={[plateRules, server.plate]} behaviors={[lockedOnWeb, clearedOnCountryChange]}
                        hint="Affichée formatée, stockée compacte, saisie filtrée" />
                </Section>

                <WitnessedSection title="Concessionnaire livreur" witness="dealerSearch">
                    <TextField name="dealerSearch" label="Recherche par nom" suggest placeholder="ga…"
                        behaviors={[lockedOnWeb, hiddenForTrainee, hiddenOnWeb, dealerSuggestions]}
                        hint="Annuaire externe : 2 caractères minimum, debounce, frappe jamais bloquée" />
                    <TextField name="dealerCodeSearch" label="Recherche par code" suggest placeholder="LA…"
                        behaviors={[lockedOnWeb, hiddenForTrainee, hiddenOnWeb, dealerCodeSuggestions]} />
                    <Row>
                        <TextField name="dealerName" label="Nom"
                            behaviors={[lockedOnWeb, hiddenForTrainee, hiddenOnWeb, ...dealerNameFromSearches]} />
                        <TextField name="dealerCode" label="Code"
                            behaviors={[lockedOnWeb, hiddenForTrainee, hiddenOnWeb, ...dealerCodeFromSearches]} />
                    </Row>
                    <TextField name="dealerAddress" label="Adresse" hint="Dérivée, lecture seule"
                        behaviors={[lockedOnWeb, hiddenForTrainee, hiddenOnWeb, derived, ...dealerAddressFromSearches]} />
                </WitnessedSection>

                <Section title="Véhicule">
                    <Row>
                        <SelectField name="brand" label="Marque" required
                            behaviors={[lockedOnWeb, hiddenForTrainee, brandOptions]} />
                        <SelectField name="model" label="Modèle" required hint="Verrouillé tant que la marque est vide"
                            behaviors={[lockedOnWeb, hiddenForTrainee, modelOptions, lockedWithoutBrand]} />
                    </Row>
                    <Row>
                        <SelectField name="trim" label="Finition" hint="Par défaut la première ; figée s'il n'y en a qu'une"
                            behaviors={[lockedOnWeb, hiddenForTrainee, trimOptions]} />
                        <SelectField name="optionPack" label="Pack d'options"
                            behaviors={[lockedOnWeb, hiddenForTrainee, packOptions]} />
                    </Row>
                    <Row>
                        <CheckField name="gps" label="GPS" hint="Alimenté par le pack"
                            behaviors={[lockedOnWeb, hiddenForTrainee, gpsFromPack]} />
                        <CheckField name="sunroof" label="Toit ouvrant" hint="Alimenté par le pack"
                            behaviors={[lockedOnWeb, hiddenForTrainee, sunroofFromPack]} />
                    </Row>
                    <Row>
                        <SelectField name="version" label="Version"
                            behaviors={[lockedOnWeb, hiddenForTrainee, versionOptions]} />
                        <TextField name="category" label="Catégorie" hint="Dérivée de la version"
                            behaviors={[lockedOnWeb, hiddenForTrainee, categoryFromVersion]} />
                    </Row>
                    <TextField name="vin" label="VIN" placeholder="1HGCM82633A004352" hint="Clé de contrôle ISO 3779"
                        validator={vinRules} behaviors={[lockedOnWeb, hiddenForTrainee]} />
                </Section>

                <Section title="Équipe">
                    <TextField name="advisorSearch" label="Rechercher dans l'équipe" placeholder="a…" hint="Filtre la liste ci-dessous, debouncé"
                        behaviors={[lockedOnWeb, hiddenForTrainee]} />
                    <Row>
                        <SelectField name="advisor" label="Conseiller" hint="Liste distante paginée ; Alan est inactif et bloque"
                            validator={advisorRules} behaviors={[lockedOnWeb, hiddenForTrainee, advisorOptions]} />
                        <SelectField name="dealership" label="Concession de rattachement" hint="Libre en création ; en édition, chef des ventes seulement"
                            behaviors={[lockedOnWeb, hiddenForTrainee, lockedInEditUnlessSalesManager, dealershipOptions]} />
                    </Row>
                </Section>

                <WitnessedSection title="Financement" witness="financing">
                    <CheckField name="financing" label="Financement" behaviors={[lockedOnWebInCreate, hiddenWhenDelivered]} />
                    <Row>
                        <NumberField name="monthlyAmount" label="Mensualité" min={0} step={10} hint="Sur le web, reste éditable sans être chef des ventes"
                            validator={monthlyAmountRules} behaviors={[lockedOnWebInCreate, hiddenWhenDelivered]} />
                        <SelectField name="currency" label="Devise" hint="Par défaut si vide ; jamais écrasée en édition"
                            behaviors={[lockedOnWebInCreate, hiddenWhenDelivered, currencyOptions]} />
                    </Row>
                </WitnessedSection>

                <WitnessedSection title="Reprise" witness="tradeIn">
                    <CheckField name="tradeIn" label="Reprise de l'ancien véhicule"
                        behaviors={[lockedOnWeb, hiddenForTrainee, hiddenWithoutTradeIn]} />
                    <TextField name="tradeInPlate" label="Plaque reprise" format={formatPlate} parse={plateInput}
                        validator={tradeInPlateRules}
                        behaviors={[lockedOnWeb, hiddenForTrainee, hiddenWithoutTradeIn, lockedWithoutTradeIn]} />
                </WitnessedSection>

                <WitnessedSection title="Interne" witness="internalNote">
                    <TextField name="internalNote" label="Note interne" required hint="Chef des ventes seulement ; obligatoire quand visible"
                        behaviors={[lockedOnWeb, hiddenUnlessSalesManager]} />
                </WitnessedSection>
            </form>

            <OrderActions mode={mode} />

            <DebugOverlay title="État du formulaire — commande de véhicule">
                <OrderDebug />
            </DebugOverlay>
        </>
    );
}
