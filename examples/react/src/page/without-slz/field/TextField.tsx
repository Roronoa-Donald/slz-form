import { useId } from "react";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import type { FieldView } from "../useVehicleOrder";
import type { FieldProps, FieldsOfType } from "./FieldProps";

export type TextKind = "text" | "email" | "tel" | "password";

/** Le même champ texte que l'onglet slz-form, à un détail près : il reçoit une vue, il ne déclare rien. Aucun badge : il n'y a pas de flags, seulement des booléens. */
export function TextField<K extends FieldsOfType<string>>(props: FieldProps<K> & {
    kind?: TextKind;
    placeholder?: string;
    maxLength?: number;
    suggest?: boolean;
    format?: (stored: string) => string;
    parse?: (typed: string) => string;
}) {
    const { mode, name, label, hint, kind = "text", placeholder, maxLength, suggest, format, parse } = props;
    const field: FieldView<FieldsOfType<string>> = props.field;
    const listId = useId();
    if (field.hidden) {
        return null;
    }
    const value = field.value ?? "";
    const suggestions = suggest ? field.options : [];
    return (
        <OutlinedFieldShell
            id={`without-slz:${mode}:${name}`} name={name} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
            isLoading={field.loading}
        >
            <input
                type={kind}
                value={format ? format(value) : value}
                placeholder={placeholder}
                maxLength={maxLength}
                disabled={field.locked || field.readonly}
                list={suggestions.length > 0 ? listId : undefined}
                onChange={(event) => field.onChange(parse ? parse(event.target.value) : event.target.value)}
                onBlur={field.onBlur}
            />
            {suggestions.length > 0 && (
                <datalist id={listId} data-testid="suggestions">
                    {suggestions.map((option) => (
                        <option key={option.value} value={option.value} />
                    ))}
                </datalist>
            )}
        </OutlinedFieldShell>
    );
}
