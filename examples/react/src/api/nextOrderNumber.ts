import { call, onReset } from "./client";

let nextNumber = 3000;
onReset(() => {
    nextNumber = 3000;
});

/** Le prochain n° de commande, quand la numérotation automatique est active (B23, B52). */
export function nextOrderNumber(): Promise<string> {
    return call("nextOrderNumber", "", () => {
        nextNumber += 1;
        return `CMD-${nextNumber}`;
    });
}
