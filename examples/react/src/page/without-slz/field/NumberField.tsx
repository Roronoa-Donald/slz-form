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
            id={`without-slz:${mode}:${name}`} name={name} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
            isLoading={field.loading}
        >
            <input
                type="number"
                min={min}
                step={step}
                value={field.value ?? ""}
                disabled={field.locked || field.readonly}
                onChange={(event) => field.onChange(event.target.value === "" ? undefined : event.target.valueAsNumber)}
                onBlur={field.onBlur}
            />
        </OutlinedFieldShell>
    );
}
