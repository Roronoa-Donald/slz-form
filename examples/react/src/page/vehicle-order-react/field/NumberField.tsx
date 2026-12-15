import { NumberInput } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import type { FieldView } from "../useVehicleOrder";
import type { FieldProps, FieldsOfType } from "./FieldProps";

export function NumberField<K extends FieldsOfType<number>>(props: FieldProps<K> & { min?: number; step?: number }) {
    const { mode, name, label, hint, min, step } = props;
    const field: FieldView<FieldsOfType<number>> = props.field;
    if (field.hidden) {
        return null;
    }
    return (
        <OutlinedFieldShell
            id={`react:${mode}:${name}`} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
            isLoading={field.loading}
        >
            <NumberInput
                value={field.value} min={min} step={step} disabled={field.locked || field.readonly}
                onChange={field.onChange} onBlur={field.onBlur}
            />
        </OutlinedFieldShell>
    );
}
