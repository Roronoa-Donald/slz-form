import { TextInput, type TextKind } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import type { FieldView } from "../useVehicleOrder";
import type { FieldProps, FieldsOfType } from "./FieldProps";

/** Le même champ texte que l'onglet slz-form, à un détail près : il reçoit une vue, il ne déclare rien. Aucun badge : il n'y a pas de flags, seulement des booléens. */
export function TextField<K extends FieldsOfType<string>>(props: FieldProps<K> & {
    kind?: TextKind;
    placeholder?: string;
    suggest?: boolean;
    format?: (stored: string) => string;
    parse?: (typed: string) => string;
}) {
    const { mode, name, label, hint, kind, placeholder, suggest, format, parse } = props;
    const field: FieldView<FieldsOfType<string>> = props.field;
    if (field.hidden) {
        return null;
    }
    const value = field.value ?? "";
    return (
        <OutlinedFieldShell
            id={`react:${mode}:${name}`} label={label} hint={hint}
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
