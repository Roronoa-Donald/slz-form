import { TextInput, type TextKind } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import { REQUIRED_MESSAGE } from "@/form/vehicle-order";
import { useField } from "../form";
import { errorOf } from "./errorOf";
import type { FieldProps, FieldsOfType } from "./FieldProps";

/**
 * Un champ texte de la commande. Il **déclare** le champ au formulaire avec ce
 * qu'il reçoit en props, puis affiche en lisant des flags. `format` et `parse`
 * couvrent la plaque : stockée compacte, affichée formatée (B60, B67), saisie
 * filtrée (B62).
 */
export function TextField(props: FieldProps<FieldsOfType<string>> & {
    kind?: TextKind;
    placeholder?: string;
    suggest?: boolean;
    format?: (stored: string) => string;
    parse?: (typed: string) => string;
}) {
    const { name, label, hint, initialValue, required, validator, behaviors, kind, placeholder, suggest, format, parse } = props;
    const field = useField({ name, initialValue, required, requiredMessage: REQUIRED_MESSAGE, validator, behaviors });

    if (field.hasFlag("invisible")) {
        return null;
    }

    const value = field.value ?? "";
    return (
        <OutlinedFieldShell
            id={`order:${name}`} label={label} hint={hint}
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
