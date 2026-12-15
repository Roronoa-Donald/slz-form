# `component/` — les briques partagées par les deux onglets

Tout ce qui est ici est **muet** : une valeur, des callbacks, du balisage. Rien ne
connaît le moteur, ni le formulaire, ni React au-delà du rendu.

- `input/` — `TextInput`, `SelectInput`, `CheckboxInput`, `NumberInput` : un
  contrôle natif habillé, qui reçoit `value`, `disabled`, `onChange`, `onBlur`.
- `OutlinedFieldShell` — l'enveloppe d'un champ : libellé dans l'encoche,
  indication, erreur, badges. Elle reçoit des booléens et des chaînes.
- `Tabs`, `DebugOverlay`, `renderCounter` — la page et son inspecteur.

Les deux onglets de la démo rendent **exactement le même balisage** parce qu'ils
passent tous les deux par ces briques. C'est ce qui permet de les comparer : la
seule chose qui diffère entre eux, c'est la façon de tenir l'état.

## Où sont les composants de champ ?

Pas ici. Un `TextField`, un `SelectField`, un `CheckField` existe en **deux
implémentations**, une par onglet, et chacune vit à côté de la page qui la
possède. Cette séparation est propre à l'exemple : la démo compare deux façons
de tenir l'état, le moteur slz-form et React seul, et il fallait que les deux
implémentations d'un même champ soient dissociées pour que la comparaison reste
lisible. Une application réelle n'en aurait qu'une.

| Onglet | Dossier | Ce que le composant fait |
|---|---|---|
| slz-form | `page/vehicle-order-slz/field/` | **Déclare** le champ au formulaire avec ce qu'il reçoit en props (`name`, `required`, `validator`, `behaviors`), via le `useField` de l'instance module de ce formulaire, puis affiche en lisant des **flags** (`hasFlag`, `hasAny`). |
| React pur | `page/vehicle-order-react/field/` | Reçoit une **vue** déjà calculée par le hook `useVehicleOrder` (`hidden`, `locked`, `error`…) et affiche des booléens. Il ne déclare rien, le hook sait tout. |

Ces deux familles ont la même API côté JSX et rendent la même chose à l'écran.
Elles ne sont pas dans `component/` parce qu'elles ne sont pas réutilisables
hors de leur page : la première importe l'instance du formulaire et son type de
champs, la seconde le type de vue du hook. Les mettre ici aurait couplé les
briques partagées à un formulaire précis, et à un moteur pour l'une des deux.

C'est un choix assumé, pas un provisoire : la démo n'utilise ni provider ni
contexte React. Un composant de champ slz-form sait sur quel formulaire il
s'abonne parce qu'il l'importe.
