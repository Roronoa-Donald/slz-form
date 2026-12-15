import type { ReactNode } from "react";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import { CheckboxInput, NumberInput, SelectInput, TextInput, type TextKind } from "@/component/input";
import { countRender } from "@/component/renderCounter";
import type { FieldView } from "./useVehicleOrder";

/**
 * Les mêmes composants de champ que l'onglet slz-form, à un détail près : ils
 * reçoivent une **vue** calculée par le hook au lieu de lire un contrôleur.
 * Aucun badge : il n'y a pas de flags, il n'y a que des booléens dérivés.
 */

const shellId = (mode: string, name: string) => `react:${mode}:${name}`;

interface BaseProps {
    mode: string;
    name: string;
    label: string;
    hint?: string;
}

export function Text(props: BaseProps & {
    field: FieldView<string>;
    kind?: TextKind;
    placeholder?: string;
    suggest?: boolean;
    format?: (stored: string) => string;
    parse?: (typed: string) => string;
}) {
    const { mode, name, label, hint, field, kind, placeholder, suggest, format, parse } = props;
    if (field.hidden) {
        return null;
    }
    const value = field.value ?? "";
    return (
        <OutlinedFieldShell
            id={shellId(mode, name)} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
            isLoading={field.loading}
        >
            <TextInput
                kind={kind} placeholder={placeholder}
                value={format ? format(value) : value}
                disabled={field.locked || field.readonly}
                suggestions={suggest ? field.options : undefined}
                onChange={(typed) => field.onChange(parse ? parse(typed) : typed)}
                onBlur={field.onBlur}
            />
        </OutlinedFieldShell>
    );
}

export function Select(props: BaseProps & { field: FieldView<string>; placeholder?: string }) {
    const { mode, name, label, hint, field, placeholder } = props;
    if (field.hidden) {
        return null;
    }
    return (
        <OutlinedFieldShell
            id={shellId(mode, name)} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
            isLoading={field.loading}
        >
            <SelectInput
                placeholder={placeholder} options={field.options}
                value={field.value ?? ""} disabled={field.locked}
                onChange={field.onChange} onBlur={field.onBlur}
            />
        </OutlinedFieldShell>
    );
}

export function Check(props: BaseProps & { field: FieldView<boolean> }) {
    const { mode, name, label, hint, field } = props;
    const renders = countRender(shellId(mode, name));
    if (field.hidden) {
        return null;
    }
    const showError = field.error !== undefined;
    return (
        <div className={`ocheck${showError ? " ocheck--error" : ""}`}>
            <CheckboxInput
                checked={field.value === true} disabled={field.locked}
                onChange={field.onChange} onBlur={field.onBlur}
            />
            <span className="ocheck__label">{label}</span>
            <span className="ocheck__flags">
                <span className="chip chip--renders" title="rendus de ce champ">↻ {renders}</span>
            </span>
            {(showError || hint) && <p className="ocheck__helper">{showError ? field.error : hint}</p>}
        </div>
    );
}

export function Num(props: BaseProps & { field: FieldView<number>; min?: number; step?: number }) {
    const { mode, name, label, hint, field, min, step } = props;
    if (field.hidden) {
        return null;
    }
    return (
        <OutlinedFieldShell
            id={shellId(mode, name)} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
        >
            <NumberInput
                value={field.value} min={min} step={step} disabled={field.locked}
                onChange={field.onChange} onBlur={field.onBlur}
            />
        </OutlinedFieldShell>
    );
}

/** Une section masquée par un booléen que la page calcule : la vue refait la règle (B8, à la main). */
export function Section(props: { title: string; hidden?: boolean; children: ReactNode }) {
    return (
        <section className="section" hidden={props.hidden === true}>
            <h2>{props.title}</h2>
            {props.children}
        </section>
    );
}

export function Row(props: { children: ReactNode }) {
    return <div className="row">{props.children}</div>;
}
