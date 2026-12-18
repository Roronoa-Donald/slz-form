import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import type { FieldView } from "../useVehicleOrder";
import type { FieldProps, FieldsOfType } from "./FieldProps";

export function SelectField<K extends FieldsOfType<string>>(props: FieldProps<K> & { placeholder?: string }) {
    const { mode, name, label, hint, placeholder = "—" } = props;
    const field: FieldView<FieldsOfType<string>> = props.field;
    if (field.hidden) {
        return null;
    }
    return (
        <OutlinedFieldShell
            id={`without-slz:${mode}:${name}`} name={name} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
            isLoading={field.loading}
        >
            <select
                value={field.value ?? ""}
                disabled={field.locked || field.readonly}
                onChange={(event) => field.onChange(event.target.value || undefined)}
                onBlur={field.onBlur}
            >
                <option value="">{placeholder}</option>
                {field.options.map((option) => (
                    <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>
                ))}
            </select>
        </OutlinedFieldShell>
    );
}
