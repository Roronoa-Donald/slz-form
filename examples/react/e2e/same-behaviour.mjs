/**
 * Même comportement, deux implémentations : joue le même scénario sur les deux
 * onglets « Commande » — slz-form, puis React pur — et compare ce que
 * l'utilisateur voit à chaque étape : valeurs, désactivation, visibilité,
 * options, erreurs affichées. Toute différence est un écart de comportement.
 *
 *   BASE_URL   cible (défaut http://localhost:5173)
 */
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

// Libellé exact, « * » d'obligation compris : « Code » ne doit pas tomber sur « Code postal ».
const exact = (label) => new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}( \\*)?$`);
const field = (label) =>
    page.locator(".ofield, .ocheck").filter({ has: page.locator(".ofield__label, .ocheck__label", { hasText: exact(label) }) }).first();
const control = (label) => field(label).locator("input, select").first();
const observe = async (label) => {
    const f = field(label);
    if ((await f.count()) === 0) {
        return "hidden";
    }
    const c = control(label);
    const type = await c.getAttribute("type");
    const value = type === "checkbox" ? String(await c.isChecked()) : await c.inputValue();
    const disabled = await c.isDisabled();
    const err = f.locator(".ofield__helper, .ocheck__helper");
    const errorShown = (await f.evaluate((el) => el.className.includes("--error"))) ? await err.textContent() : "";
    const options = await f.locator("option").count();
    return `${JSON.stringify(value)} ${disabled ? "locked" : "open"} opts=${options}${errorShown ? ` error=${errorShown}` : ""}`;
};
const context = (index) => page.locator(".context-bar select").nth(index);
/**
 * Plus rien en vol : ni loader d'enregistrement, ni spinner sur un champ, ni
 * « en vol » dans la barre. Les deux implémentations posent leur état de
 * chargement dès la frappe, débounce compris ; le court délai laisse React
 * poser ce que l'action vient de déclencher.
 */
const settle = async () => {
    await page.waitForTimeout(50);
    await page.waitForFunction(
        () => document.querySelector(".loader, .ofield__spinner, .chip--loading") === null,
        null,
        { timeout: 15_000 },
    );
};
const toggle = (text) => page.locator(".context-bar .ocheck", { hasText: text }).locator("input");

const LABELS = ["Rechercher dans l'équipe", "N° de commande", "Code parrainage", "Email", "Téléphone", "Contact", "Pays de livraison", "Région",
    "Code postal", "Ville", "Plaque", "Recherche par nom", "Recherche par code", "Nom", "Code", "Adresse", "Marque", "Modèle", "Finition",
    "Pack d'options", "GPS", "Toit ouvrant", "Version", "Catégorie", "VIN", "Conseiller", "Concession de rattachement",
    "Financement", "Mensualité", "Devise", "Reprise de l'ancien véhicule", "Plaque reprise", "Note interne"];

const snapshot = async (step) => {
    console.log(`  · ${step}`);
    const out = { step };
    for (const label of LABELS) {
        out[label] = await observe(label);
    }
    out.actions = (await page.locator(".actions .chip").first().textContent()) + " / " + ((await page.locator(".actions button").first().count()) ? (await page.locator(".actions button").first().textContent()) + ((await page.locator(".actions button").first().isDisabled()) ? " (disabled)" : "") : "no button");
    out.message = (await page.locator(".actions__message").count()) ? await page.locator(".actions__message").textContent() : "";
    out.notice = (await page.locator(".actions__notice").count()) ? await page.locator(".actions__notice").textContent() : "";
    return out;
};

async function scenario(tab) {
    const steps = [];
    await page.goto(`${BASE_URL}/?tab=${tab}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".ofield");
    await settle();
    steps.push(await snapshot("mount"));

    await toggle("Numérotation auto").uncheck();
    await settle();
    steps.push(await snapshot("auto off"));

    await control("N° de commande").fill("CMD-1001");
    await control("N° de commande").blur();
    await settle();
    steps.push(await snapshot("taken number"));

    await control("N° de commande").fill("CMD-2001");
    await settle();
    steps.push(await snapshot("draft number → customer prefilled"));

    await control("N° de commande").fill("bad");
    await settle();
    steps.push(await snapshot("bad format"));
    await control("N° de commande").fill("CMD-4242");
    await settle();

    await control("Pays de livraison").selectOption("FR");
    await settle();
    await control("Code postal").fill("75001");
    await control("Ville").fill("Paris");
    await control("Plaque").fill("ab-123-cd");
    await settle();
    steps.push(await snapshot("FR + postcode/city/plate"));

    await control("Pays de livraison").selectOption("CH");
    await settle();
    steps.push(await snapshot("country change → cleared"));

    await control("Marque").selectOption("aurora");
    await settle();
    await control("Modèle").selectOption("aurora-gt");
    await settle();
    steps.push(await snapshot("brand → model → single trim"));

    await control("Pack d'options").selectOption("nav");
    await control("Version").selectOption("suv-2.0");
    await settle();
    steps.push(await snapshot("pack + version derived"));

    await control("Rechercher dans l'équipe").fill("al");
    await settle();
    steps.push(await snapshot("advisor search"));
    await control("Conseiller").selectOption("a-3");
    await settle();
    steps.push(await snapshot("inactive advisor"));
    await control("Rechercher dans l'équipe").fill("");
    await settle();
    await control("Conseiller").selectOption("a-1");
    await settle();

    await control("Financement").check();
    await settle();
    steps.push(await snapshot("financing without amount"));

    await context(0).selectOption("salesManager");
    await settle();
    await control("Mensualité").fill("350");
    await control("Note interne").fill("ok");
    await settle();
    steps.push(await snapshot("sales manager"));

    await context(1).selectOption("web");
    await settle();
    steps.push(await snapshot("web channel"));
    await context(1).selectOption("dealer");
    await toggle("reprise").uncheck();
    await settle();
    steps.push(await snapshot("trade-in toggle off"));
    await toggle("reprise").check();

    await control("Recherche par nom").fill("ga");
    await settle();
    const suggestions = await page.locator("datalist option").count();
    await control("Recherche par nom").fill("d-1");
    await settle();
    steps.push({ ...(await snapshot("dealer picked")), suggestions });

    await page.locator(".actions button", { hasText: "Simuler" }).click();
    await settle();
    steps.push(await snapshot("422"));

    await control("N° de commande").fill("CMD-4243");
    await settle();
    await page.locator(".actions button").first().click();
    await settle();
    steps.push(await snapshot("submit"));

    await page.locator(".actions button", { hasText: "Réinitialiser" }).click();
    await settle();
    steps.push(await snapshot("reset"));

    // aller-retour de mode : un formulaire neuf à chaque fois, rien ne survit
    await toggle("Numérotation auto").uncheck();
    await control("Email").fill("retour@example.com");
    await page.locator(".mode-switch .tab", { hasText: "Modifier CMD-1001" }).click();
    await settle();
    await page.locator(".mode-switch .tab", { hasText: "Nouvelle" }).click();
    await settle();
    steps.push(await snapshot("back to create"));

    // édition
    await page.locator(".mode-switch .tab", { hasText: "Modifier CMD-1001" }).click();
    await settle();
    steps.push(await snapshot("edit loaded"));
    await page.locator(".actions button", { hasText: "Réinitialiser" }).click();
    await settle();
    steps.push(await snapshot("edit reset"));
    await page.locator(".mode-switch .tab", { hasText: "Nouvelle" }).click();
    await settle();
    await page.locator(".mode-switch .tab", { hasText: "Modifier CMD-1001" }).click();
    await settle();
    await control("Recherche par nom").fill("d-1");
    await settle();
    steps.push(await snapshot("edit + dealer picked"));
    await context(1).selectOption("web");
    await settle();
    steps.push(await snapshot("edit + web"));
    await context(1).selectOption("dealer");
    await toggle("livrée").check();
    await settle();
    steps.push(await snapshot("edit + delivered"));
    await toggle("livrée").uncheck();
    await context(0).selectOption("trainee");
    await settle();
    steps.push(await snapshot("edit + trainee"));
    await context(0).selectOption("seller");
    await page.locator(".actions button").first().click();
    await settle();
    steps.push(await snapshot("edit submit"));
    return steps;
}

const slz = await scenario("with-slz");
const react = await scenario("without-slz");
await browser.close();

let diffs = 0;
for (let i = 0; i < slz.length; i += 1) {
    const a = slz[i]; const b = react[i];
    for (const key of Object.keys(a)) {
        if (key === "step") continue;
        if (String(a[key]) !== String(b[key])) {
            diffs += 1;
            console.log(`DIFF [${a.step}] ${key}\n   slz   : ${a[key]}\n   react : ${b[key]}`);
        }
    }
}
console.log(`\n${slz.length} étapes, ${diffs} différence(s), ${errors.length} erreur(s) console`);
errors.slice(0, 5).forEach((e) => console.log("  console:", e));
process.exit(diffs === 0 && errors.length === 0 ? 0 : 1);
