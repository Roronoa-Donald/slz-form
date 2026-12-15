import { useState } from "react";
import { saveOrder } from "@/api/vehicle-order";
import { toVehicleOrderPatch, toVehicleOrderPayload, type OrderMode } from "@/form/vehicle-order";
import { countRender } from "@/component/renderCounter";
import { form, resetOrder, server, useField, useForm } from "./form";

/** À la place du bouton, pour un profil qui ne peut pas enregistrer (B14). */
export const NO_RIGHTS_MESSAGE = "Vous n'avez pas les droits pour enregistrer cette commande.";

/**
 * La seule pièce abonnée au formulaire entier. `await submit()` puis envoi :
 * aucune transition d'état à deviner (B75). Sur le web, en édition, un profil
 * autre que chef des ventes n'envoie que ce qu'il peut modifier, en PATCH ; les
 * autres envoient tout, en PUT (B73). Le stagiaire n'a pas de bouton : un texte
 * le dit (B14).
 */
export function OrderActions({ mode }: { mode: OrderMode }) {
    const { hasFlag, submit } = useForm();
    const role = useField({ name: "role" });
    const channel = useField({ name: "channel" });
    const restricted = mode === "edit" && channel.value === "web" && role.value !== "salesManager";
    const [message, setMessage] = useState<string | null>(null);
    const renders = countRender(`order:${mode}:actions`);

    const send = async () => {
        setMessage(null);
        if (!(await submit())) {
            setMessage("Refusé : des champs sont invalides ou une vérification a échoué.");
            return;
        }
        const payload = restricted ? toVehicleOrderPatch(form) : toVehicleOrderPayload(form);
        try {
            const saved = await saveOrder(payload);
            setMessage(`Enregistré (${saved.id}) : ${JSON.stringify(payload).slice(0, 160)}…`);
        } catch {
            // Le formulaire n'est verrouillé que pendant `submitting` : rien à relâcher (B76).
            setMessage("L'envoi a échoué : le formulaire reste éditable.");
        }
    };

    /** Un 422 simulé : le serveur refuse le n° — rattaché au champ, pas à un toast (B69). */
    const rejectFromServer = () => {
        server.orderNumber.set([{ message: "Refusé par le serveur (422)", severity: "error", code: "server" }]);
        setMessage("Le serveur a répondu 422 : l'erreur est posée sur le champ.");
    };

    /** Retour aux valeurs initiales, dans le mode courant. */
    const reset = () => resetOrder(mode);

    return (
        <div className="actions">
            <span className={`chip chip--${hasFlag("valid") ? "valid" : "error"}`}>
                {hasFlag("valid") ? "valide" : "incomplet"}
            </span>
            {hasFlag("loading") && <span className="chip chip--loading">en vol</span>}
            {role.value === "trainee" ? (
                <p className="actions__notice">{NO_RIGHTS_MESSAGE}</p>
            ) : (
                <button type="button" onClick={() => void send()} disabled={hasFlag("submitting")}>
                    {hasFlag("submitting") ? "Envoi…" : mode === "create" ? "Créer la commande" : "Enregistrer"}
                </button>
            )}
            <button type="button" className="ghost" onClick={reset}>Réinitialiser</button>
            <button type="button" className="ghost" onClick={rejectFromServer}>Simuler un 422</button>
            <span className="chip chip--renders" title="rendus de cette barre">↻ {renders}</span>
            {message && <p className="actions__message">{message}</p>}
        </div>
    );
}
