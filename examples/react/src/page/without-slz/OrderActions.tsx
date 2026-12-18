import { useState } from "react";
import { saveOrder } from "@/api";
import { countRender } from "@/component/renderCounter";
import { toPatch, toPayload } from "./payload";
import type { VehicleOrderHook } from "./useVehicleOrder";

/** À la place du bouton, pour un profil qui ne peut pas enregistrer (B14). */
const NO_RIGHTS_MESSAGE = "Vous n'avez pas les droits pour enregistrer cette commande.";

/**
 * `await submit()` puis envoi, comme en face. Sur le web, en édition, un profil
 * autre que chef des ventes n'envoie que le financement, en PATCH ; les autres
 * envoient tout, en PUT (B73). Le stagiaire n'a pas de bouton : un texte le dit (B14).
 */
export function OrderActions({ order }: { order: VehicleOrderHook }) {
    const { mode, context, status, valid, anyLoading, submit, current, release, reset, rejectFromServer, mounted, hidden, verdicts } = order;
    // Comme en face : une erreur sur un champ visible désactive l'envoi. Un verdict
    // « unverified » en est une, la vérification distante n'a pas rendu de verdict.
    const anyError = mounted.some((name) => !hidden(name) && (verdicts[name]?.verdict === "error" || verdicts[name]?.verdict === "unverified"));
    const [message, setMessage] = useState<string | null>(null);
    const renders = countRender(`without-slz:${mode}:actions`);

    const send = async () => {
        setMessage(null);
        if (!(await submit())) {
            setMessage("Refusé : des champs sont invalides ou une vérification a échoué.");
            return;
        }
        // Relu après l'`await` : ce que les différés ont écrit pendant la soumission en fait partie (B40).
        const fresh = current();
        try {
            const restricted = mode === "edit" && fresh.context.channel === "web" && fresh.context.role !== "salesManager";
            const payload = restricted ? toPatch(fresh.values, mode) : toPayload(fresh.values, mode);
            const saved = await saveOrder(payload);
            setMessage(`Enregistré (${saved.id}) : ${JSON.stringify(payload).slice(0, 160)}…`);
        } catch {
            release(); // B76
            setMessage("L'envoi a échoué : le formulaire reste éditable.");
        }
    };

    return (
        <div className="actions">
            <span className={`chip chip--${valid ? "valid" : "error"}`}>{valid ? "valide" : "incomplet"}</span>
            {anyLoading && <span className="chip chip--loading">en vol</span>}
            {context.role === "trainee" ? (
                <p className="actions__notice">{NO_RIGHTS_MESSAGE}</p>
            ) : (
                <button type="button" onClick={() => void send()} disabled={status === "submitting" || anyError}>
                    {status === "submitting" ? "Envoi…" : mode === "create" ? "Créer la commande" : "Enregistrer"}
                </button>
            )}
            <button type="button" className="ghost" onClick={reset}>Réinitialiser</button>
            <button type="button" className="ghost" onClick={() => {
                rejectFromServer("Refusé par le serveur (422)");
                setMessage("Le serveur a répondu 422 : l'erreur est posée sur le champ.");
            }}>
                Simuler un 422
            </button>
            <span className="chip chip--renders" title="rendus de cette barre">↻ {renders}</span>
            {message && <p className="actions__message">{message}</p>}
        </div>
    );
}
