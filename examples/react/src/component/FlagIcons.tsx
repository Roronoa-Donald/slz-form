import { FLAG_ICONS } from "./flagIconTable";

/** Les icônes des états que porte un champ, dans l'ordre de la légende ; rien si aucun. */
export function FlagIcons({ flags }: { flags: readonly string[] }) {
    const shown = FLAG_ICONS.filter(({ flag }) => flags.includes(flag));
    if (shown.length === 0) {
        return null;
    }
    return (
        <span className="debug__icons">
            {shown.map(({ flag, icon, label }) => (
                <span key={flag} className="debug__icon" data-tip={label} aria-label={label}>{icon}</span>
            ))}
        </span>
    );
}
