import { CheckboxInput } from "@/component/input";
import { countRender } from "@/component/renderCounter";
import type { FieldProps } from "./FieldProps";

export function CheckField(props: FieldProps<boolean | undefined>) {
    const { mode, name, label, hint, field } = props;
    const renders = countRender(`react:${mode}:${name}`);
    if (field.hidden) {
        return null;
    }
    const showError = field.error !== undefined;
    return (
        <div className={`ocheck${showError ? " ocheck--error" : ""}`}>
            <CheckboxInput
                checked={field.value === true} disabled={field.locked || field.readonly}
                onChange={field.onChange} onBlur={field.onBlur}
            />
            <span className="ocheck__label">{label}</span>
            <span className="ocheck__flags">
                <span className="chip chip--renders" title="rendus de ce champ">↻ {renders}</span>
            </span>
            {(showError || hint) && <p className="ocheck__helper">{showError ? field.error : hint}</p>}
        </div>
    );
}
