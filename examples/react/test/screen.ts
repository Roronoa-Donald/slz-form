/**
 * Lire et piloter la commande **telle qu'elle s'affiche**, sans rien savoir de
 * l'implémentation derrière : les deux onglets rendent le même balisage, les
 * mêmes helpers servent aux deux.
 */
import { act, fireEvent, waitFor } from "@testing-library/react";
import { expect, vi } from "vitest";

const sameLabel = (label: string, text: string): boolean => text.replace(/\s\*$/, "").trim() === label;

/** L'enveloppe d'un champ, par son libellé exact ; `null` quand le champ n'est pas à l'écran. */
export function shell(label: string): HTMLElement | null {
    const found = [...document.querySelectorAll(".ofield__label, .ocheck__label")]
        .find((element) => sameLabel(label, element.textContent ?? ""))
        ?.closest(".ofield, .ocheck");
    return found instanceof HTMLElement ? found : null;
}

export function control(label: string): HTMLInputElement | HTMLSelectElement {
    const found = shell(label)?.querySelector("input, select");
    if (found instanceof HTMLInputElement || found instanceof HTMLSelectElement) {
        return found;
    }
    throw new Error(`[test] champ « ${label} » absent de l'écran`);
}

export const visible = (label: string): boolean => shell(label) !== null;
export const disabled = (label: string): boolean => control(label).disabled;
export const loading = (label: string): boolean => shell(label)?.querySelector(".ofield__spinner") !== null;

export function valueOf(label: string): string | boolean {
    const element = control(label);
    return element instanceof HTMLInputElement && element.type === "checkbox" ? element.checked : element.value;
}

/** Le message d'erreur affiché, ou `undefined` si le champ ne montre pas d'erreur. */
export function errorShown(label: string): string | undefined {
    const element = shell(label);
    if (element === null || !element.className.includes("--error")) {
        return undefined;
    }
    return element.querySelector(".ofield__helper, .ocheck__helper")?.textContent ?? "";
}

export const optionValues = (label: string): string[] =>
    [...control(label).querySelectorAll("option")].map((option) => option.value).filter((value) => value !== "");
export const optionLabels = (label: string): string[] =>
    [...control(label).querySelectorAll("option")].map((option) => option.textContent ?? "").filter((_, index) => index > 0);
export const suggestionsOf = (label: string): string[] =>
    [...(shell(label)?.querySelectorAll("datalist option") ?? [])].map((option) => (option instanceof HTMLOptionElement ? option.value : ""));

export const typeInto = (label: string, text: string): void => {
    fireEvent.change(control(label), { target: { value: text } });
};
export const choose = (label: string, value: string): void => {
    fireEvent.change(control(label), { target: { value } });
};
export const blur = (label: string): void => {
    fireEvent.blur(control(label));
};
export const tick = (label: string, on: boolean): void => {
    const element = control(label);
    if (element instanceof HTMLInputElement && element.checked !== on) {
        fireEvent.click(element);
    }
};

// ── la barre de contexte ────────────────────────────────────────────────────
const contextSelect = (index: number): HTMLSelectElement => {
    const element = document.querySelectorAll(".context-bar select")[index];
    if (!(element instanceof HTMLSelectElement)) {
        throw new Error(`[test] select de contexte ${index} absent`);
    }
    return element;
};
export const setRole = (role: "seller" | "salesManager" | "trainee"): void => {
    fireEvent.change(contextSelect(0), { target: { value: role } });
};
export const setChannel = (channel: "dealer" | "web"): void => {
    fireEvent.change(contextSelect(1), { target: { value: channel } });
};
export const toggle = (text: string, on: boolean): void => {
    const check = [...document.querySelectorAll(".context-bar .ocheck")]
        .find((element) => (element.querySelector(".ocheck__label")?.textContent ?? "").includes(text));
    const input = check?.querySelector("input");
    if (!(input instanceof HTMLInputElement)) {
        throw new Error(`[test] toggle « ${text} » absent`);
    }
    if (input.checked !== on) {
        fireEvent.click(input);
    }
};

// ── les actions et l'état global ────────────────────────────────────────────
export function button(text: string): HTMLButtonElement {
    const found = [...document.querySelectorAll(".actions button")].find((element) => (element.textContent ?? "").includes(text));
    if (!(found instanceof HTMLButtonElement)) {
        throw new Error(`[test] bouton « ${text} » absent`);
    }
    return found;
}
export const hasButton = (text: string): boolean =>
    [...document.querySelectorAll(".actions button")].some((element) => (element.textContent ?? "").includes(text));
export const validity = (): string => document.querySelector(".actions .chip")?.textContent ?? "";
export const status = (): string => document.querySelector(".debug__status .chip")?.textContent ?? "";
export const message = (): string => document.querySelector(".actions__message")?.textContent ?? "";
export const notice = (): string => document.querySelector(".actions__notice")?.textContent ?? "";
export const sectionHidden = (title: string): boolean =>
    [...document.querySelectorAll("section.section")].find((section) => section.querySelector("h2")?.textContent === title)?.hasAttribute("hidden") ?? false;

/** Plus rien en vol : ni spinner sur un champ, ni « en vol » dans la barre. */
export const settled = (timeout = 4000): Promise<void> =>
    waitFor(() => {
        expect(document.querySelectorAll(".ofield__spinner").length).toBe(0);
        expect(document.querySelectorAll(".chip--loading").length).toBe(0);
    }, { timeout });

/** Avance l'horloge contrôlée d'exactement `ms`, dans `act` pour que React pose ce qui arrive entre-temps. */
export const wait = (ms: number): Promise<void> => act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
});
