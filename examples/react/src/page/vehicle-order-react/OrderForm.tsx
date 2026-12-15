import { useLayoutEffect } from "react";
import { DebugOverlay } from "@/component/DebugOverlay";
import type { OrderMode } from "@/form/vehicle-order/fields";
import { compactPlate, formatPlate } from "@/form/vehicle-order/format";
import type { VehicleOrderRecord } from "@/form/vehicle-order/record";
import { ContextBar } from "./ContextBar";
import { CheckField, NumberField, Row, Section, SelectField, TextField } from "./field";
import { OrderActions } from "./OrderActions";
import { OrderDebug } from "./OrderDebug";
import { useVehicleOrder } from "./useVehicleOrder";

/** Lettres, chiffres et tirets, 9 caractères au plus (B62). */
const plateInput = (typed: string) => compactPlate(typed.replace(/[^A-Za-z0-9-]/g, "").slice(0, 9));

/**
 * Le formulaire : le hook tient tout l'état, les composants reçoivent une vue
 * par champ. En édition, l'enregistrement est posé avant le premier affichage
 * des champs (B4) ; les effets de montage rejouent dessus (B2).
 */
export function OrderForm({ mode, record }: { mode: OrderMode; record?: VehicleOrderRecord }) {
    const order = useVehicleOrder(mode);
    const { field, context, setContext, loadRecord } = order;
    const isEdit = mode === "edit";

    useLayoutEffect(() => {
        if (record !== undefined) {
            loadRecord(record);
        }
    }, [record, loadRecord]);

    return (
        <>
            <ContextBar mode={mode} context={context} setContext={setContext} />

            <form className="oform__form" onSubmit={(event) => event.preventDefault()}>
                <Section title="Identification">
                    <TextField mode={mode} name="orderNumber" label="N° de commande" placeholder="CMD-0000" field={field("orderNumber")}
                        hint="CMD-1001 et CMD-1002 existent ; CMD-2001 et CMD-2002 sont des brouillons qui préremplissent le client" />
                    {!isEdit && <TextField mode={mode} name="referralCode" label="Code parrainage" hint="Présent en création seulement" field={field("referralCode")} />}
                </Section>

                <Section title="Client">
                    <TextField mode={mode} name="customerEmail" label="Email" kind="email" field={field("customerEmail")} />
                    <Row>
                        <TextField mode={mode} name="customerPhone" label="Téléphone" kind="tel" placeholder="06 12 34 56 78" field={field("customerPhone")} />
                        <TextField mode={mode} name="customerContact" label="Contact" field={field("customerContact")} />
                    </Row>
                </Section>

                <Section title="Livraison">
                    <Row>
                        <SelectField mode={mode} name="deliveryCountry" label="Pays de livraison" field={field("deliveryCountry")} />
                        <SelectField mode={mode} name="deliveryRegion" label="Région" hint="Rechargée quand le pays change" field={field("deliveryRegion")} />
                    </Row>
                    <Row>
                        <TextField mode={mode} name="postcode" label="Code postal" hint="Format selon le pays ; vidé quand le pays change" field={field("postcode")} />
                        <TextField mode={mode} name="deliveryCity" label="Ville" field={field("deliveryCity")} />
                    </Row>
                    <TextField mode={mode} name="plate" label="Plaque" placeholder="AB-123-CD" field={field("plate")}
                        format={formatPlate} parse={plateInput}
                        hint="Affichée formatée, stockée compacte, saisie filtrée" />
                </Section>

                <Section title="Concessionnaire livreur" hidden={field("dealerSearch").hidden}>
                    <TextField mode={mode} name="dealerSearch" label="Recherche par nom" suggest placeholder="ga…" field={field("dealerSearch")}
                        hint="Annuaire externe : 2 caractères minimum, debounce, frappe jamais bloquée" />
                    <TextField mode={mode} name="dealerCodeSearch" label="Recherche par code" suggest placeholder="LA…" field={field("dealerCodeSearch")} />
                    <Row>
                        <TextField mode={mode} name="dealerName" label="Nom" field={field("dealerName")} />
                        <TextField mode={mode} name="dealerCode" label="Code" field={field("dealerCode")} />
                    </Row>
                    <TextField mode={mode} name="dealerAddress" label="Adresse" hint="Dérivée, lecture seule" field={field("dealerAddress")} />
                </Section>

                <Section title="Véhicule">
                    <Row>
                        <SelectField mode={mode} name="brand" label="Marque" field={field("brand")} />
                        <SelectField mode={mode} name="model" label="Modèle" hint="Verrouillé tant que la marque est vide" field={field("model")} />
                    </Row>
                    <Row>
                        <SelectField mode={mode} name="trim" label="Finition" hint="Par défaut la première ; figée s'il n'y en a qu'une" field={field("trim")} />
                        <SelectField mode={mode} name="optionPack" label="Pack d'options" field={field("optionPack")} />
                    </Row>
                    <Row>
                        <CheckField mode={mode} name="gps" label="GPS" hint="Alimenté par le pack" field={field("gps")} />
                        <CheckField mode={mode} name="sunroof" label="Toit ouvrant" hint="Alimenté par le pack" field={field("sunroof")} />
                    </Row>
                    <Row>
                        <SelectField mode={mode} name="version" label="Version" field={field("version")} />
                        <TextField mode={mode} name="category" label="Catégorie" hint="Dérivée de la version" field={field("category")} />
                    </Row>
                    <TextField mode={mode} name="vin" label="VIN" placeholder="1HGCM82633A004352" hint="Clé de contrôle ISO 3779" field={field("vin")} />
                </Section>

                <Section title="Équipe">
                    <TextField mode={mode} name="advisorSearch" label="Rechercher dans l'équipe" placeholder="a…" hint="Filtre la liste ci-dessous, debouncé" field={field("advisorSearch")} />
                    <Row>
                        <SelectField mode={mode} name="advisor" label="Conseiller" hint="Liste distante paginée ; Alan est inactif et bloque" field={field("advisor")} />
                        <SelectField mode={mode} name="dealership" label="Concession de rattachement" hint="Libre en création ; en édition, chef des ventes seulement" field={field("dealership")} />
                    </Row>
                </Section>

                <Section title="Financement" hidden={field("financing").hidden}>
                    <CheckField mode={mode} name="financing" label="Financement" field={field("financing")} />
                    <Row>
                        <NumberField mode={mode} name="monthlyAmount" label="Mensualité" min={0} step={10} hint="Sur le web, reste éditable sans être chef des ventes" field={field("monthlyAmount")} />
                        <SelectField mode={mode} name="currency" label="Devise" hint="Par défaut si vide ; jamais écrasée en édition" field={field("currency")} />
                    </Row>
                </Section>

                <Section title="Reprise" hidden={field("tradeIn").hidden}>
                    <CheckField mode={mode} name="tradeIn" label="Reprise de l'ancien véhicule" field={field("tradeIn")} />
                    <TextField mode={mode} name="tradeInPlate" label="Plaque reprise" format={formatPlate} parse={plateInput} field={field("tradeInPlate")} />
                </Section>

                <Section title="Interne" hidden={field("internalNote").hidden}>
                    <TextField mode={mode} name="internalNote" label="Note interne" hint="Chef des ventes seulement ; obligatoire quand visible" field={field("internalNote")} />
                </Section>
            </form>

            <OrderActions order={order} />

            <DebugOverlay title="État du formulaire — React pur">
                <OrderDebug order={order} />
            </DebugOverlay>
        </>
    );
}
