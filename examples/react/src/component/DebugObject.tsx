/** L'objet du formulaire, tel quel, en JSON lisible : ce que l'application manipule vraiment. */
export function DebugObject({ value }: { value: unknown }) {
    return <pre className="debug__object">{JSON.stringify(value, null, 2)}</pre>;
}
