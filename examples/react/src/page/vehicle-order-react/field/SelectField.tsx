import { SelectInput } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import type { FieldView } from "../useVehicleOrder";
import type { FieldProps, FieldsOfType } from "./FieldProps";

export function SelectField<K extends FieldsOfType<string>>(props: FieldProps<K> & { placeholder?: string }) {
    const { mode, name, label, hint, placeholder } = props;
    const field: FieldView<FieldsOfType<string>> = props.field;
    if (field.hidden) {
        return null;
    }
    return (
        <OutlinedFieldShell
            id={`react:${mode}:${name}`} label={label} hint={hint}
            required={field.required} showError={field.error !== undefined} error={field.error}
            isLoading={field.loading}
        >
            <SelectInput
                placeholder={placeholder} options={field.options}
                value={field.value ?? ""} disabled={field.locked || field.readonly}
                onChange={field.onChange} onBlur={field.onBlur}
            />
        </OutlinedFieldShell>
    );
}
