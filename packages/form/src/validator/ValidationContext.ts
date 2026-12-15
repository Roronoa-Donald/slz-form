import type { AnyFieldView } from "../field/FieldView";
import type { FormView } from "../form/FormView";

/**
 * Lecture du formulaire offerte à `validate` (invariants 8 et 9).
 *
 * Aucune méthode de mutation : le validator **juge**, il n'écrit pas. Et il ne
 * lit que ce qu'il a déclaré dans `watch` — `watched()` throw sur un nom non
 * déclaré, exactement comme pour un behavior (invariants 7 et 23).
 */
export interface ValidationContext {
    readonly name: string;
    readonly form: FormView;
    /**
     * Avorté au démontage du champ, exactement comme celui d'un behavior.
     * Une règle qui touche le réseau doit le passer à `fetch` et le vérifier
     * après chaque `await` : sans ça, retirer vingt lignes d'une liste lance
     * vingt requêtes orphelines.
     */
    readonly signal: AbortSignal;
    watched(name: string): AnyFieldView | null;
    /**
     * Route l'échec d'une règle vers le formulaire (invariant 38).
     *
     * Injecté **au site du catch** : le validator ne journalise plus rien
     * lui-même. La base l'appelle quand une règle asynchrone rejette, le
     * composite quand un membre casse — chacun passe le nom de la règle fautive
     * et l'objet levé, que le `FieldController` enveloppe dans un `EngineError`
     * de `scope: "validator"`.
     *
     * Optionnel, et **absent du contexte détaché** : un validator appelé hors
     * d'un formulaire n'a nulle part où router, et se tait — angle mort assumé.
     */
    reportFailure?(rule: string, error: unknown): void;
}
