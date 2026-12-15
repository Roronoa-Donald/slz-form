import { NumberInput } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import { REQUIRED_MESSAGE } from "@/form/vehicle-order";
import { useField } from "../form";
import { errorOf } from "./errorOf";
import type { FieldProps, FieldsOfType } from "./FieldProps";

export function NumberField(props: FieldProps<FieldsOfType<number>> & { min?: number; step?: number }) {
    const { name, label, hint, initialValue, required, validator, behaviors, min, step } = props;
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
            <NumberInput
                value={field.value} min={min} step={step}
                disabled={field.hasAny("locked", "readonly")}
                onChange={field.onChange} onBlur={field.onBlur} onFocus={field.onFocus}
            />
        </OutlinedFieldShell>
    );
}
