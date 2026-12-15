import type { ReactNode } from "react";
import type { FieldNameOf, MetaOf, ValidationIssue, ValueOf } from "slz-form";
import type { VehicleOrderFields } from "@/form/vehicle-order";
import { countRender } from "@/component/renderCounter";
import { CheckboxInput, NumberInput, SelectInput, TextInput, type TextKind } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import { useOrder } from "./OrderContext";

/** Les champs dont la valeur est du type demandé — `<Num name="plate" />` ne compile pas. */
type FieldsOfType<V> = {
    [K in keyof VehicleOrderFields]: ValueOf<VehicleOrderFields[K]> extends V ? K : never;
}[keyof VehicleOrderFields];

/** Idem, sans meta sur les options : un `<Select>` à options statiques ne sert pas un champ à meta. */
type SelectableFields = {
    [K in keyof VehicleOrderFields]: ValueOf<VehicleOrderFields[K]> extends string ? K : never;
}[keyof VehicleOrderFields];

interface BaseProps<K extends keyof VehicleOrderFields> {
    name: K;
    label: string;
    hint?: string;
}

const shellId = (mode: string, name: string) => `order:${mode}:${name}`;

/**
 * Le moteur pose un constat `unverified` quand aucune règle n'a pu rendre de
 * verdict (réseau tombé) ; son message est générique et en anglais, la vue
 * le remplace par le sien.
 */
export const UNVERIFIED_MESSAGE = "Vérification indisponible";
const errorOf = (field: { error: string | undefined; issues: readonly ValidationIssue[] }): string | undefined =>
    field.issues.some((issue) => issue.code === "unverified") ? UNVERIFIED_MESSAGE : field.error;

/**
 * Un champ texte. Il ne déclare **rien** : règles et réactions vivent dans le
 * module `vehicle-order`, la vue affiche. `format` et `parse` couvrent la
 * plaque : stockée compacte, affichée formatée (B60, B67), saisie filtrée (B62).
 */
export function Text(props: BaseProps<FieldsOfType<string>> & {
    kind?: TextKind;
    placeholder?: string;
    suggest?: boolean;
    format?: (stored: string) => string;
    parse?: (typed: string) => string;
}) {
    const { name, label, hint, kind, placeholder, suggest, format, parse } = props;
    const { mode, hooks } = useOrder();
    const field = hooks.useField({ name });

    if (field.hasFlag("invisible")) {
        return null;
    }

    const value = field.value ?? "";
    return (
        <OutlinedFieldShell
            id={shellId(mode, name)} label={label} hint={hint}
            required={field.hasFlag("required")} showError={field.hasFlag("error")} error={errorOf(field)}
            isLoading={field.hasFlag("loading")} badges={field.flags}
        >
            <TextInput
                kind={kind} placeholder={placeholder}
                value={format ? format(value) : value}
                disabled={field.hasAny("locked", "readonly")}
                suggestions={suggest ? field.options.map((option) => ({ value: option.value, label: option.label })) : undefined}
                onChange={(typed) => field.onChange(parse ? parse(typed) : typed)}
                onBlur={field.onBlur} onFocus={field.onFocus}
            />
        </OutlinedFieldShell>
    );
}

export function Select(props: BaseProps<SelectableFields> & { placeholder?: string }) {
    const { name, label, hint, placeholder } = props;
    const { mode, hooks } = useOrder();
    const field = hooks.useField({ name });

    if (field.hasFlag("invisible")) {
        return null;
    }

    return (
        <OutlinedFieldShell
            id={shellId(mode, name)} label={label} hint={hint}
            required={field.hasFlag("required")} showError={field.hasFlag("error")} error={errorOf(field)}
            isLoading={field.hasFlag("loading")} badges={field.flags}
        >
            <SelectInput
                placeholder={placeholder}
                options={field.options.map((option) => ({ value: option.value, label: option.label }))}
                value={field.value ?? ""} disabled={field.hasFlag("locked")}
                onChange={field.onChange} onBlur={field.onBlur} onFocus={field.onFocus}
            />
        </OutlinedFieldShell>
    );
}

/** Case + libellé sur une ligne, comme un `FormControlLabel` ; les flags à droite. */
export function Check(props: BaseProps<FieldsOfType<boolean>>) {
    const { name, label, hint } = props;
    const { mode, hooks } = useOrder();
    const field = hooks.useField({ name });
    const renders = countRender(shellId(mode, name));

    if (field.hasFlag("invisible")) {
        return null;
    }

    const showError = field.hasFlag("error");
    return (
        <div className={`ocheck${showError ? " ocheck--error" : ""}`}>
            <CheckboxInput
                checked={field.value === true}
                disabled={field.hasFlag("locked") || field.hasFlag("readonly")}
                onChange={field.onChange} onBlur={field.onBlur}
            />
            <span className="ocheck__label">{label}</span>
            <span className="ocheck__flags">
                {field.flags.map((badge) => (
                    <span key={badge} className={`chip chip--${badge}`}>{badge}</span>
                ))}
                <span className="chip chip--renders" title="rendus de ce champ">↻ {renders}</span>
            </span>
            {(showError || hint) && <p className="ocheck__helper">{showError ? errorOf(field) : hint}</p>}
        </div>
    );
}

export function Num(props: BaseProps<FieldsOfType<number>> & { min?: number; step?: number }) {
    const { name, label, hint, min, step } = props;
    const { mode, hooks } = useOrder();
    const field = hooks.useField({ name });

    if (field.hasFlag("invisible")) {
        return null;
    }

    return (
        <OutlinedFieldShell
            id={shellId(mode, name)} label={label} hint={hint}
            required={field.hasFlag("required")} showError={field.hasFlag("error")} error={errorOf(field)}
            badges={field.flags}
        >
            <NumberInput
                value={field.value} min={min} step={step}
                disabled={field.hasFlag("locked")}
                onChange={field.onChange} onBlur={field.onBlur} onFocus={field.onFocus}
            />
        </OutlinedFieldShell>
    );
}

export function Section(props: { title: string; children: ReactNode }) {
    return (
        <section className="section">
            <h2>{props.title}</h2>
            {props.children}
        </section>
    );
}

/**
 * Une section qui se masque sur un **champ témoin** (B8) : la vue lit un flag,
 * elle ne refait pas la règle. Ses champs restent **montés** : masqués, ils
 * continuent d'envoyer leur valeur (B71). Composant à part pour que le témoin
 * soit obligatoire et typé : une `Section` sans témoin ne s'abonne à rien.
 */
export function WitnessedSection(props: { title: string; witness: FieldNameOf<VehicleOrderFields>; children: ReactNode }) {
    const { hooks } = useOrder();
    const field = hooks.useField({ name: props.witness });

    return (
        <section className="section" hidden={field.hasFlag("invisible")}>
            <h2>{props.title}</h2>
            {props.children}
        </section>
    );
}

/** Deux champs côte à côte. Si l'un est caché, l'autre prend la largeur. */
export function Row(props: { children: ReactNode }) {
    return <div className="row">{props.children}</div>;
}

/** Garde-fou de typage : `MetaOf` reste utilisable par un composant qui lirait le meta. */
export type OptionMeta<K extends keyof VehicleOrderFields> = MetaOf<VehicleOrderFields[K]>;
