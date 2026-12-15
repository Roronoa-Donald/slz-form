import { CheckboxInput } from "@/component/input";
import { countRender } from "@/component/renderCounter";
import { REQUIRED_MESSAGE } from "@/form/vehicle-order";
import { useField } from "../form";
import { errorOf } from "./errorOf";
import type { FieldProps, FieldsOfType } from "./FieldProps";

/** Case + libellé sur une ligne ; les flags à droite. */
export function CheckField(props: FieldProps<FieldsOfType<boolean>>) {
    const { name, label, hint, initialValue, required, validator, behaviors } = props;
    const field = useField({ name, initialValue, required, requiredMessage: REQUIRED_MESSAGE, validator, behaviors });
    const renders = countRender(`order:${name}`);

    if (field.hasFlag("invisible")) {
        return null;
    }

    const showError = field.hasFlag("error");
    return (
        <div className={`ocheck${showError ? " ocheck--error" : ""}`}>
            <CheckboxInput
                checked={field.value === true}
                disabled={field.hasAny("locked", "readonly")}
                onChange={field.onChange} onBlur={field.onBlur}
            />
            <span className="ocheck__label">{label}</span>
            <span className="ocheck__flags">
                {field.flags.map((badge) => (
                    <span key={badge} className={`chip chip--${badge}`}>{badge}</span>
                ))}
                <span className="chip chip--renders" title="rendus de ce champ">↻ {renders}</span>
            </span>
            {(showError || hint) && <p className="ocheck__helper">{showError ? errorOf(field) : hint}</p>}
        </div>
    );
}
