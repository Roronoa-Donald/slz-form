import { useLayoutEffect, useReducer } from "react";
import { DebugOverlay } from "@/component/DebugOverlay";
import type { OrderMode, VehicleOrderRecord } from "@/form/vehicle-order";
import { formatPlate, plateInput } from "@/formatter";
import {
    assignOrderNumber,
    clearOnCountryChange,
    copyGpsFromPack,
    copySunroofFromPack,
    deriveCategoryFromVersion,
    hideForTrainee,
    hideOnWeb,
    hideUnlessSalesManager,
    hideWhenDelivered,
    hideWithoutTradeIn,
    loadAdvisorOptions,
    loadBrandOptions,
    loadCountryOptions,
    loadCurrencyOptions,
    loadDealershipOptions,
    loadModelOptions,
    loadPackOptions,
    loadRegionOptions,
    loadTrimOptions,
    loadVersionOptions,
    lockInEdit,
    lockInEditUnlessSalesManager,
    lockOnWeb,
    lockOnWebInCreate,
    lockOrderNumber,
    lockWhileCheckingOrder,
    lockWithoutBrand,
    lockWithoutTradeIn,
    lookupCountryFromDealer,
    lookupDealerAddress,
    lookupDealerCode,
    lookupDealerName,
    makeReadOnly,
    prefillCustomerContactFromDraft,
    prefillCustomerEmailFromDraft,
    prefillCustomerPhoneFromDraft,
    suggestDealerCodes,
    suggestDealers,
} from "./behavior";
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
} from "./validator";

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
    useLayoutEffect(() => { openOrder(mode, record) }, [mode, record]);
    
    const isEdit = mode === "edit";

    return (
        <>
            <ContextBar mode={mode} />
            <form className="oform__form" onSubmit={(event) => event.preventDefault()}>
                <Section title="Identification">
                    <TextField name="orderNumber" label="N° de commande" placeholder="CMD-0000" required
                        validator={[orderNumberRules, server.orderNumber]}
                        behaviors={[lockOnWeb, assignOrderNumber, lockOrderNumber]}
                        hint="CMD-1001 et CMD-1002 existent ; CMD-2001 et CMD-2002 sont des brouillons qui préremplissent le client" />
                    {!isEdit && (
                        <TextField name="referralCode" label="Code parrainage" hint="Présent en création seulement"
                            behaviors={[lockOnWeb]} />
                    )}
                </Section>

                <Section title="Client">
                    <TextField name="customerEmail" label="Email" kind="email" validator={emailRules}
                        behaviors={[lockOnWeb, prefillCustomerEmailFromDraft, lockWhileCheckingOrder]} />
                    <Row>
                        <TextField name="customerPhone" label="Téléphone" kind="tel" placeholder="06 12 34 56 78" validator={phoneRules}
                            behaviors={[lockOnWeb, prefillCustomerPhoneFromDraft, lockWhileCheckingOrder]} />
                        <TextField name="customerContact" label="Contact"
                            behaviors={[lockOnWeb, prefillCustomerContactFromDraft, lockWhileCheckingOrder]} />
                    </Row>
                </Section>

                <Section title="Livraison">
                    <Row>
                        <SelectField name="deliveryCountry" label="Pays de livraison" required
                            behaviors={[lockOnWeb, loadCountryOptions, ...lookupCountryFromDealer, lockInEdit]} />
                        <SelectField name="deliveryRegion" label="Région" hint="Rechargée quand le pays change"
                            behaviors={[lockOnWeb, loadRegionOptions]} />
                    </Row>
                    <Row>
                        <TextField name="postcode" label="Code postal" hint="Format selon le pays ; vidé quand le pays change"
                            validator={postcodeRules} behaviors={[lockOnWeb, clearOnCountryChange]} />
                        <TextField name="deliveryCity" label="Ville" behaviors={[lockOnWeb, clearOnCountryChange]} />
                    </Row>
                    <TextField name="plate" label="Plaque" placeholder="AB-123-CD"
                        format={formatPlate} parse={plateInput}
                        validator={[plateRules, server.plate]} behaviors={[lockOnWeb, clearOnCountryChange]}
                        hint="Affichée formatée, stockée compacte, saisie filtrée" />
                </Section>

                <WitnessedSection title="Concessionnaire livreur" witness="dealerSearch">
                    <TextField name="dealerSearch" label="Recherche par nom" suggest placeholder="ga…"
                        behaviors={[lockOnWeb, hideForTrainee, hideOnWeb, suggestDealers]}
                        hint="Annuaire externe : 2 caractères minimum, debounce, frappe jamais bloquée" />
                    <TextField name="dealerCodeSearch" label="Recherche par code" suggest placeholder="LA…"
                        behaviors={[lockOnWeb, hideForTrainee, hideOnWeb, suggestDealerCodes]} />
                    <Row>
                        <TextField name="dealerName" label="Nom"
                            behaviors={[lockOnWeb, hideForTrainee, hideOnWeb, ...lookupDealerName]} />
                        <TextField name="dealerCode" label="Code"
                            behaviors={[lockOnWeb, hideForTrainee, hideOnWeb, ...lookupDealerCode]} />
                    </Row>
                    <TextField name="dealerAddress" label="Adresse" hint="Dérivée, lecture seule"
                        behaviors={[lockOnWeb, hideForTrainee, hideOnWeb, makeReadOnly, ...lookupDealerAddress]} />
                </WitnessedSection>

                <Section title="Véhicule">
                    <Row>
                        <SelectField name="brand" label="Marque" required
                            behaviors={[lockOnWeb, hideForTrainee, loadBrandOptions]} />
                        <SelectField name="model" label="Modèle" required hint="Verrouillé tant que la marque est vide"
                            behaviors={[lockOnWeb, hideForTrainee, loadModelOptions, lockWithoutBrand]} />
                    </Row>
                    <Row>
                        <SelectField name="trim" label="Finition" hint="Par défaut la première ; figée s'il n'y en a qu'une"
                            behaviors={[lockOnWeb, hideForTrainee, loadTrimOptions]} />
                        <SelectField name="optionPack" label="Pack d'options"
                            behaviors={[lockOnWeb, hideForTrainee, loadPackOptions]} />
                    </Row>
                    <Row>
                        <CheckField name="gps" label="GPS" hint="Alimenté par le pack"
                            behaviors={[lockOnWeb, hideForTrainee, copyGpsFromPack]} />
                        <CheckField name="sunroof" label="Toit ouvrant" hint="Alimenté par le pack"
                            behaviors={[lockOnWeb, hideForTrainee, copySunroofFromPack]} />
                    </Row>
                    <Row>
                        <SelectField name="version" label="Version"
                            behaviors={[lockOnWeb, hideForTrainee, loadVersionOptions]} />
                        <TextField name="category" label="Catégorie" hint="Dérivée de la version"
                            behaviors={[lockOnWeb, hideForTrainee, deriveCategoryFromVersion]} />
                    </Row>
                    <TextField name="vin" label="VIN" placeholder="1HGCM82633A004352" hint="Clé de contrôle ISO 3779"
                        validator={vinRules} behaviors={[lockOnWeb, hideForTrainee]} />
                </Section>

                <Section title="Équipe">
                    <TextField name="advisorSearch" label="Rechercher dans l'équipe" placeholder="a…" hint="Filtre la liste ci-dessous, debouncé"
                        behaviors={[lockOnWeb, hideForTrainee]} />
                    <Row>
                        <SelectField name="advisor" label="Conseiller" hint="Liste distante paginée ; Alan est inactif et bloque"
                            validator={advisorRules} behaviors={[lockOnWeb, hideForTrainee, loadAdvisorOptions]} />
                        <SelectField name="dealership" label="Concession de rattachement" hint="Libre en création ; en édition, chef des ventes seulement"
                            behaviors={[lockOnWeb, hideForTrainee, lockInEditUnlessSalesManager, loadDealershipOptions]} />
                    </Row>
                </Section>

                <WitnessedSection title="Financement" witness="financing">
                    <CheckField name="financing" label="Financement" behaviors={[lockOnWebInCreate, hideWhenDelivered]} />
                    <Row>
                        <NumberField name="monthlyAmount" label="Mensualité" min={0} step={10} hint="Sur le web, reste éditable sans être chef des ventes"
                            validator={monthlyAmountRules} behaviors={[lockOnWebInCreate, hideWhenDelivered]} />
                        <SelectField name="currency" label="Devise" hint="Par défaut si vide ; jamais écrasée en édition"
                            behaviors={[lockOnWebInCreate, hideWhenDelivered, loadCurrencyOptions]} />
                    </Row>
                </WitnessedSection>

                <WitnessedSection title="Reprise" witness="tradeIn">
                    <CheckField name="tradeIn" label="Reprise de l'ancien véhicule"
                        behaviors={[lockOnWeb, hideForTrainee, hideWithoutTradeIn]} />
                    <TextField name="tradeInPlate" label="Plaque reprise" format={formatPlate} parse={plateInput}
                        validator={tradeInPlateRules}
                        behaviors={[lockOnWeb, hideForTrainee, hideWithoutTradeIn, lockWithoutTradeIn]} />
                </WitnessedSection>

                <WitnessedSection title="Interne" witness="internalNote">
                    <TextField name="internalNote" label="Note interne" required hint="Chef des ventes seulement ; obligatoire quand visible"
                        behaviors={[lockOnWeb, hideUnlessSalesManager]} />
                </WitnessedSection>
            </form>

            <OrderActions mode={mode} />

            <DebugOverlay title="État du formulaire — commande de véhicule">
                <OrderDebug />
            </DebugOverlay>
        </>
    );
}
