import { FLAG_ICONS } from "./flagIconTable";

/**
 * La légende de l'inspecteur, la même pour les deux onglets : ce que veulent
 * dire les marques du tableau et les puces de la barre d'état.
 */
export function DebugLegend() {
    return (
        <details className="debug__legend">
            <summary>Légende</summary>
            <dl>
                <dt>⚙ <em>nom</em></dt>
                <dd>Un champ de <strong>contexte</strong> : rôle, canal, toggles, mode, id. Il n'est pas saisi dans le formulaire, mais les règles des autres champs le lisent.</dd>
                <dt><span className="debug__legend-dim">nom estompé</span></dt>
                <dd>Un champ <strong>masqué</strong> à l'écran. Il reste dans le formulaire et dans ce tableau, mais sa validité est remplacée par « masqué, hors validité » : son verdict, même en erreur, ne compte pas pour la soumission.</dd>
                <dt>Colonnes</dt>
                <dd>Le nom, les états du champ, sa valeur courante, sa validité, puis son premier message d'erreur.</dd>
                <dt>États</dt>
                <dd className="debug__legend-icons">
                    {FLAG_ICONS.map(({ flag, icon, label }) => (
                        <span key={flag}><span className="debug__icon">{icon}</span> {label}</span>
                    ))}
                </dd>
                <dt>
                    <span className="chip chip--pristine">pristine</span> <span className="chip chip--valid">valid</span> <span className="chip chip--error">error</span>
                </dt>
                <dd>La validité : pas encore vérifié, vérifié et bon, vérifié et refusé.</dd>
                <dt><span className="chip chip--renders">↻ n</span></dt>
                <dd>Sur chaque champ : le nombre de rendus React de ce composant depuis l'ouverture. En développement, StrictMode double chaque rendu.</dd>
                <dt>API : …</dt>
                <dd>Les appels envoyés à l'API simulée depuis l'ouverture, par opération.</dd>
            </dl>
        </details>
    );
}
