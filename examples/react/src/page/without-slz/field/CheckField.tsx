import { countRender } from "@/component/renderCounter";
import type { FieldView } from "../useVehicleOrder";
import type { FieldProps, FieldsOfType } from "./FieldProps";

export function CheckField<K extends FieldsOfType<boolean>>(props: FieldProps<K>) {
    const { mode, name, label, hint } = props;
    const field: FieldView<FieldsOfType<boolean>> = props.field;
    const renders = countRender(`without-slz:${mode}:${name}`);
    if (field.hidden) {
        return null;
    }
    const showError = field.error !== undefined;
    return (
        <div className={`ocheck${showError ? " ocheck--error" : ""}`} data-field={name}>
            <input
                type="checkbox"
                checked={field.value === true}
                disabled={field.locked || field.readonly}
                onChange={(event) => field.onChange(event.target.checked)}
                onBlur={field.onBlur}
            />
            <span className="ocheck__label">{label}</span>
            <span className="ocheck__flags">
                <span className="chip chip--renders" title="rendus de ce champ">↻ {renders}</span>
            </span>
            {(showError || hint) && <p className="ocheck__helper">{showError ? field.error : hint}</p>}
        </div>
    );
}
