import { Issues } from "./Issues";
import type { ValidationContext } from "./ValidationContext";
import type { ValidationIssue } from "./ValidationIssue";
import type { ValidationOptions } from "./ValidationOptions";
import { ValidationReport } from "./ValidationReport";
import type { ValidatorListener } from "./ValidatorListener";
import type { ValidatorState } from "./ValidatorState";
import type { ValidatorStatus } from "./ValidatorStatus";

/**
 * Autorité de validité pour un champ (invariant 13). Générique sur le type de
 * valeur, ce qui couvre texte, options, multi-options, fichiers, dates, heures
 * et datetimes — on sous-classe avec le `T` voulu.
 *
 * Les behaviors ne décident jamais de la validité ; ils y réagissent.
 */
export abstract class IValidator<T = string> {
    /**
     * Ce que porte un champ dont aucune règle n'a pu rendre de verdict.
     *
     * Bloquant — une valeur non vérifiée n'est pas une valeur acceptée — et muni
     * d'un `code`, pour que la vue le distingue d'un vrai refus.
     */
    private static readonly UNVERIFIED: ValidationIssue = Object.freeze({
        message: "Validation unavailable",
        severity: "error",
        code: "unverified",
    });

    private static makeState(status: ValidatorStatus, issues: readonly ValidationIssue[]): ValidatorState {
        return { status, issues, errors: Issues.from(issues).errors };
    }

    /** Contexte de repli quand un validator est appelé hors d'un formulaire. */
    private static detachedContext(): ValidationContext {
        return {
            name: "<detached>",
            form: { name: "<detached>", status: "idle", field: () => null, values: () => ({}) },
            signal: new AbortController().signal,
            watched: () => null,
            // Pas de `reportFailure` : un validator appelé hors d'un formulaire n'a
            // nulle part où router son échec. Silence détaché, assumé.
        };
    }

    /**
     * Champs que ce validator lit pour statuer. Le FieldController les agrège
     * dans le graphe de dépendances, ce qui déclenche une **revalidation
     * automatique** quand l'un d'eux change : c'est ce qui rend la validation
     * croisée possible sans que le consommateur ait à la rejouer à la main.
     */
    readonly watch?: readonly string[];

    /**
     * Exécuter les règles **même sur une valeur vide**.
     *
     * Par défaut une valeur vide court-circuite : seul `required` s'exprime, ce
     * qui évite qu'un validator d'email crie sur un champ facultatif laissé
     * blanc. Mais une règle qui décide elle-même de l'obligation — « obligatoire
     * si le compte est pro » — doit pouvoir se prononcer sur du vide. Elle le
     * déclare, et reçoit alors une valeur éventuellement `undefined`.
     */
    readonly validateWhenEmpty?: boolean;

    private state: ValidatorState = IValidator.makeState("pristine", []);
    private options: ValidationOptions = {};
    private readonly listeners = new Set<ValidatorListener>();
    /**
     * Canal distinct pour les demandes de revalidation.
     *
     * Un drapeau unique, consommé par le premier abonné réveillé, laissait les
     * suivants sans rien : un membre partagé entre deux champs n'en faisait
     * revalider qu'un. Chaque abonné a désormais son propre appel.
     */
    private readonly staleListeners = new Set<ValidatorListener>();
    /** Jeton de run monotone — un résultat périmé ne doit pas écraser un plus frais. */
    private run = 0;
    /**
     * Le rapport de la passe en vol, tant qu'elle attend une règle
     * asynchrone. `abandon()` publie ce qu'il contient : c'est le seul endroit
     * où vit ce que la passe a déjà conclu.
     */
    private inflight: ValidationReport | null = null;

    /**
     * Les règles propres au champ. Les constats passent par `report` ; renvoyer
     * une promesse pour une règle asynchrone (le champ porte `loading` pendant
     * ce temps).
     *
     * `ctx` donne accès en lecture aux champs déclarés dans `watch`.
     */
    protected abstract validate(
        value: T,
        report: ValidationReport,
        ctx: ValidationContext,
    ): void | Promise<void>;

    setOptions(options: ValidationOptions): this {
        this.options = options;
        return this;
    }

    getState(): ValidatorState {
        return this.state;
    }

    subscribe(listener: ValidatorListener): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    async handle(value: T | undefined, ctx: ValidationContext = IValidator.detachedContext()): Promise<ValidatorState> {
        const run = ++this.run;
        const report = new ValidationReport();
        const empty = this.isEmpty(value);

        if (this.options.required && empty) {
            report.error(this.options.requiredMessage ?? "This field is required", { code: "required" });
        }

        // Les deux ne s'excluent pas : une règle qui a demandé à se prononcer
        // sur du vide doit l'être même quand `required` a déjà parlé. C'est le
        // cas d'un constat serveur « ce champ manque », qui porterait sinon sur
        // la saisie suivante.
        let pending: void | Promise<void> = undefined;
        try {
            pending = this.runInto(value, report, ctx);
        } catch (error) {
            // Une règle synchrone qui lève prend le même chemin qu'une règle
            // asynchrone qui rejette. Laisser l'exception sortir d'ici sautait
            // `publish` : le verdict rendu sur la valeur précédente restait
            // affiché, et la valeur courante partait comme valide.
            ctx.reportFailure?.(this.constructor.name, error);
            report.fail();
        }
        if (pending instanceof Promise) {
            this.setState(IValidator.makeState("loading", this.state.issues));
            this.inflight = report;
            try {
                await pending;
            } catch (error) {
                // Routé vers le formulaire, jamais journalisé (invariant 38) :
                // le contexte détaché ne porte pas le sink, donc un validator
                // hors formulaire se tait.
                ctx.reportFailure?.(this.constructor.name, error);
                report.fail();
                // Une règle qui casse — un réseau tombé — n'est pas un verdict.
                // Mais les règles qui ont **réussi** dans la même passe en ont
                // un : `required`, et tout membre synchrone d'un composite. Les
                // jeter revenait à contourner un champ obligatoire et à effacer
                // un constat serveur déjà posé.
                //
                // À une règle qui veut signaler son propre échec de le faire
                // explicitement, par `report.error(...)` ou `report.warn(...)`.
            }
        }

        if (run !== this.run) {
            return this.state;
        }

        this.inflight = null;
        this.publish(report);
        return this.state;
    }

    /**
     * Exécute les règles de ce validator dans un rapport **fourni**, sans
     * toucher à son propre état ni au sien de `required`.
     *
     * C'est ce que la composition appelle : le composite reste seul porteur de
     * l'état publié, et surtout un membre synchrone n'introduit pas de tour
     * asynchrone — sinon composer deux règles synchrones ferait clignoter
     * `loading` à chaque frappe.
     */
    runInto(
        value: T | undefined,
        report: ValidationReport,
        ctx: ValidationContext,
    ): void | Promise<void> {
        if (!this.isEmpty(value) || this.validateWhenEmpty === true) {
            return this.validate(value as T, report, ctx);
        }
        return undefined;
    }

    /**
     * Publie le résultat d'une passe.
     *
     * Un refus est toujours publié : il vient d'une règle qui a conclu.
     *
     * Une passe **interrompue** sans refus, elle, n'a pas de verdict. Deux
     * réponses étaient tentantes et toutes deux fausses : déclarer la valeur
     * valide laisse passer ce que la règle aurait peut-être refusé ; garder le
     * verdict précédent recolle à la valeur courante un jugement rendu sur une
     * autre. On dit donc ce qui est vrai — **la valeur n'est pas vérifiée** —
     * et cela bloque, avec un `code` pour que la vue en fasse ce qu'elle veut.
     *
     * Une règle qui préfère tolérer sa propre panne l'attrape et le dit
     * elle-même, par `report.warn(...)` : elle a alors conclu.
     */
    private publish(report: ValidationReport): void {
        if (report.hasError) {
            this.setState(IValidator.makeState("error", [...report.issues]));
            return;
        }
        if (report.interrupted) {
            this.setState(IValidator.makeState("error", [...report.issues, IValidator.UNVERIFIED]));
            return;
        }
        this.setState(IValidator.makeState("valid", [...report.issues]));
    }

    /**
     * Fait partir sans attendre une validation différée en cours.
     *
     * Sans effet ici : seuls les validators qui diffèrent leur exécution le
     * redéfinissent. Le FieldController l'appelle au blur et à la soumission,
     * pour ne jamais statuer sur une valeur périmée.
     */
    flush(): void {
        // no-op
    }

    /**
     * Signale que ce validator doit être **rejoué**, et pas seulement relu.
     *
     * Sert aux validators dont le verdict peut changer sans que la valeur
     * bouge : des issues injectées de l'extérieur, une règle qui dépend d'un
     * autre champ. Le FieldController relance alors une validation au lieu de
     * se contenter de republier l'état courant.
     */
    protected requestRevalidation(): void {
        for (const listener of this.staleListeners) {
            listener();
        }
    }

    /**
     * Abandonne une validation en vol : sort de `loading`, et invalide le run
     * pour que son résultat tardif soit écarté.
     *
     * Sans ça, une règle dont la promesse ne retombe jamais laissait le champ
     * occupé et condamnait toutes les soumissions suivantes — le pendant côté
     * behavior était traité, celui-ci non.
     *
     * Une passe abandonnée est une passe **interrompue** : elle publie ce
     * qu'elle a déjà conclu — un refus, `required`, un membre synchrone —, et
     * à défaut `unverified`, bloquant. Revenir au statut d'avant `loading`
     * recollait à la valeur courante un verdict rendu sur une autre (#20).
     */
    abandon(): void {
        this.run += 1;
        const report = this.inflight;
        this.inflight = null;
        if (this.state.status === "loading" && report) {
            report.fail();
            this.publish(report);
        }
    }

    /** S'abonner aux demandes de revalidation, indépendamment des changements d'état. */
    onStale(listener: ValidatorListener): () => void {
        this.staleListeners.add(listener);
        return () => {
            this.staleListeners.delete(listener);
        };
    }

    reset(): void {
        this.run += 1;
        this.inflight = null;
        this.setState(IValidator.makeState("pristine", []));
    }

    get issues(): readonly ValidationIssue[] {
        return this.state.issues;
    }

    get errors(): readonly string[] {
        return Issues.from(this.state.issues).errors;
    }

    get firstError(): string | null {
        return this.errors[0] ?? null;
    }

    get hasError(): boolean {
        return this.state.status === "error";
    }

    protected isEmpty(value?: T): boolean {
        if (value === undefined || value === null) {
            return true;
        }
        if (typeof value === "string") {
            return value.trim() === "";
        }
        if (Array.isArray(value)) {
            return value.length === 0;
        }
        // `false` n'est vide que si le champ l'a demandé : une case à cocher
        // obligatoire n'est pas la même chose qu'un booléen renseigné à faux.
        if (value === false) {
            return this.options.requiredTrue === true;
        }
        return false;
    }

    private setState(next: ValidatorState): void {
        if (next.status === this.state.status && Issues.from(next.issues).equals(Issues.from(this.state.issues))) {
            return;
        }
        this.state = next;
        for (const listener of this.listeners) {
            listener();
        }
    }
}
