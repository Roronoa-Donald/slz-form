import { SelectInput } from "@/component/input";
import { OutlinedFieldShell } from "@/component/OutlinedFieldShell";
import type { FieldProps } from "./FieldProps";

export function SelectField(props: FieldProps<string | undefined> & { placeholder?: string }) {
    const { mode, name, label, hint, field, placeholder } = props;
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
