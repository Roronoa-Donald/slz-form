import type { ReactNode } from "react";
import { countRender } from "./renderCounter";

export interface OutlinedFieldShellProps {
    /** Unique sur la page : clé du compteur de rendus. */
    id: string;
    /** Le nom du champ, posé en `data-field` : l'inspecteur s'en sert pour y mener. */
    name: string;
    label: string;
    hint?: string;
    required?: boolean;
    showError?: boolean;
    error?: string;
    isLoading?: boolean;
    badges?: readonly string[];
    children: ReactNode;
}

/**
 * L'enveloppe d'un champ de la commande : un contrôle « outlined » pleine
 * largeur, libellé dans l'encoche, texte d'aide ou d'erreur dessous — la mise
 * en forme classique d'un back-office. Partagée par les
 * deux implémentations, à dessein : même balisage des deux côtés, la
 * comparaison n'isole que la gestion d'état. Les badges sont les flags du
 * moteur ; l'autre côté n'en a pas. Présentation seule, aucun état.
 */
export function OutlinedFieldShell(props: OutlinedFieldShellProps) {
    const { id, name, label, hint, required, showError, error, isLoading, badges = [], children } = props;
    const renders = countRender(id);

    return (
        <div className={`ofield${showError ? " ofield--error" : ""}`} data-field={name}>
            <label className="ofield__label">
                {label}
                {required && <span className="ofield__required"> *</span>}
            </label>
            <span className="ofield__flags">
                {badges.map((badge) => (
                    <span key={badge} className={`chip chip--${badge}`}>{badge}</span>
                ))}
                <span className="chip chip--renders" title="rendus de ce champ">↻ {renders}</span>
            </span>

            <div className="ofield__control">
                {children}
                {isLoading && <span className="ofield__spinner" aria-label="chargement" />}
            </div>

            {(showError || hint) && (
                <p className="ofield__helper">{showError ? error : hint}</p>
            )}
        </div>
    );
}
