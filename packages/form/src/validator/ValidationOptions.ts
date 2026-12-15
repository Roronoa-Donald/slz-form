export interface ValidationOptions {
    required?: boolean;
    requiredMessage?: string;
    /**
     * Traite `false` comme une valeur vide, pour les cases à cocher qui doivent
     * être cochées. Sans cette option, `required` laisse passer `false` : c'est
     * une valeur booléenne parfaitement renseignée.
     */
    requiredTrue?: boolean;
}
