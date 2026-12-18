import { describe, expect, it } from "vitest";
import { HiddenField, TextField } from "@/page/with-slz/field";

/**
 * Le typage des composants de champ génériques, vérifié par `tsc` (le tsconfig
 * inclut `test`) : le nom du formulaire est contraint à `Forms`, le nom du champ
 * à la map de **ce** formulaire et au type de valeur du composant, et un champ
 * réservé à `HiddenField` n'est pas accepté ailleurs.
 */
describe("composants de champ : form + name contraints par Forms", () => {
    it("un nom de formulaire ou de champ inconnu ne compile pas", () => {
        const ok = <TextField form="vehicle-order" name="postcode" label="Code postal" />;
        // @ts-expect-error — « nope » n'est pas un champ de la commande
        const unknownField = <TextField form="vehicle-order" name="nope" label="?" />;
        // @ts-expect-error — « nope » n'est pas un formulaire de l'application
        const unknownForm = <TextField form="nope" name="postcode" label="?" />;
        // @ts-expect-error — `financing` est un booléen, pas un texte
        const wrongType = <TextField form="vehicle-order" name="financing" label="?" />;
        // @ts-expect-error — `mode` passe par HiddenField
        const hiddenAsText = <TextField form="vehicle-order" name="mode" label="?" />;
        const hidden = <HiddenField form="vehicle-order" name="mode" value="create" />;
        // @ts-expect-error — `postcode` n'est pas un champ caché
        const visibleAsHidden = <HiddenField form="vehicle-order" name="postcode" value="" />;
        expect([ok, unknownField, unknownForm, wrongType, hiddenAsText, hidden, visibleAsHidden]).toHaveLength(7);
    });
});
