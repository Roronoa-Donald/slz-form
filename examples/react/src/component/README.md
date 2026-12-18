# `component/` — ce que les deux onglets partagent

Tout ce qui est ici est écrit **une fois** pour toute l'application et ne
connaît ni le moteur ni un formulaire précis.

- `OutlinedFieldShell` — l'enveloppe d'un champ : libellé dans l'encoche,
  indication, erreur, badges, compteur de rendus. Elle reçoit des booléens et
  des chaînes ; le contrôle natif est rendu par le composant de champ de
  chaque onglet.
- `Tabs`, `DebugOverlay`, `renderCounter` — la coquille et son inspecteur.
- `outlined.css` — le style des champs, des sections et de la barre de
  contexte.

Les composants de champ, eux, sont dans chaque onglet : `page/with-slz/field/`
parle au moteur, `page/without-slz/field/` reçoit une vue du hook. Même API côté
JSX, même rendu ; c'est le script e2e qui garantit qu'ils restent identiques.
