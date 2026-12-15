import { SelectInput } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import { REQUIRED_MESSAGE } from "@/form/vehicle-order";
import { useField } from "../form";
import { errorOf } from "./errorOf";
import type { FieldProps, FieldsOfType } from "./FieldProps";

/** Un select de la commande ; ses options viennent d'une réaction, statique ou distante. */
export function SelectField(props: FieldProps<FieldsOfType<string>> & { placeholder?: string }) {
    const { name, label, hint, initialValue, required, validator, behaviors, placeholder } = props;
    const field = useField({ name, initialValue, required, requiredMessage: REQUIRED_MESSAGE, validator, behaviors });

    if (field.hasFlag("invisible")) {
        return null;
    }

    return (
        <OutlinedFieldShell
            id={`order:${name}`} label={label} hint={hint}
            required={field.hasFlag("required")} showError={field.hasFlag("error")} error={errorOf(field)}
            isLoading={field.hasFlag("loading")} badges={field.flags}
        >
            <SelectInput
                placeholder={placeholder}
                options={field.options.map((option) => ({ value: option.value, label: option.label }))}
                value={field.value ?? ""} disabled={field.hasAny("locked", "readonly")}
                onChange={field.onChange} onBlur={field.onBlur} onFocus={field.onFocus}
            />
        </OutlinedFieldShell>
    );
}
