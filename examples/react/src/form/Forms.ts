import type { VehicleOrderFields } from "./fields";

/**
 * Les formulaires de l'application, par nom : ce qui contraint `form="…"` sur
 * un composant de champ, et donne la map de champs qui contraint `name="…"`.
 * Un formulaire déclaré ici doit être enregistré dans `register.ts` sous le
 * même nom.
 */
export type Forms = {
    "vehicle-order": VehicleOrderFields;
};

export type FormName = keyof Forms;

/**
 * Les champs de chaque formulaire que rien ne saisit : ils passent par
 * `HiddenField`, et les autres composants de champ les refusent.
 */
export type HiddenFields = {
    "vehicle-order": "mode" | "orderId";
};
