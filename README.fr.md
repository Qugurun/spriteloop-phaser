# SpriteLoop pour Phaser

**Langues :** [English](README.md) · [Русский](README.ru.md) · Français · [Español](README.es.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md)

[![npm version](https://img.shields.io/badge/npm-v0.2.0-4f7cff?style=for-the-badge)](#installation)

> Pour les bogues et les demandes de fonctionnalités concernant l'application de bureau SpriteLoop, utilisez le
> [gestionnaire de tickets de l'application SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app/issues).

SpriteLoop pour Phaser 4.2.1 ajoute la lecture des paquets d'animation `.spla` exportés depuis
l'éditeur [SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app). Le
plugin enregistre un type de fichier personnalisé pour le chargeur, analyse les manifestes des paquets, envoie
les textures des parties vers le GPU et affiche les personnages animés via `SplaObject`.

## Installation

```bash
npm install spriteloop-phaser
```

Phaser 4 est une dépendance homologue (peer dependency) :

```bash
npm install phaser
```

Pour le développement local avec ce dépôt :

```bash
npm install ../spriteloop-phaser
```

## Démarrage rapide

Enregistrez le plugin global lors de la création du jeu :

```javascript
import { AUTO, Game } from "phaser";
import SplaPlugin, { SplaObject } from "spriteloop-phaser";

const game = new Game({
  type: AUTO,
  width: 1024,
  height: 768,
  parent: "game-container",
  plugins: {
    global: [
      {
        key: "SplaPlugin",
        plugin: SplaPlugin,
        start: true,
      },
    ],
  },
  scene: {
    preload() {
      this.load.setPath("assets");
      this.load.spla("robot", "robot_idle.spla");
    },
    create() {
      this.robot = new SplaObject(this, 512, 400, "robot", {
        animation: "idle",
        loop: true,
        autoplay: true,
      });
    },
  },
});
```

TypeScript :

```typescript
import { AUTO, Game } from "phaser";
import SplaPlugin, { SplaObject } from "spriteloop-phaser";

const game = new Game({
  type: AUTO,
  width: 1024,
  height: 768,
  parent: "game-container",
  plugins: {
    global: [{ key: "SplaPlugin", plugin: SplaPlugin, start: true }],
  },
  scene: {
    preload() {
      this.load.setPath("assets");
      this.load.spla("robot", "robot_idle.spla");
    },
    create() {
      this.robot = new SplaObject(this, 512, 400, "robot", {
        animation: "idle",
        loop: true,
      });
    },
  },
});
```

## Utilisation

Chargez un paquet `.spla` dans `preload()` et créez un `SplaObject` dans `create()`.
L'argument d'animation peut être soit l'ID d'animation exporté, soit son nom
d'affichage. Les ID exacts sont recherchés avant les noms.

```javascript
import { SplaObject } from "spriteloop-phaser";

export class GameScene extends Phaser.Scene {
  preload() {
    this.load.spla("hero", "characters/hero.spla");
  }

  create() {
    this.hero = new SplaObject(this, 400, 300, "hero", {
      skin: "default",
      animation: "idle",
      loop: true,
      autoplay: true,
    });
  }
}
```

Contrôlez la lecture depuis le code de la scène :

```javascript
this.hero.play("walk", { loop: true });
this.hero.stop();

// Se déplacer dans l'animation via le lecteur sous-jacent
this.hero.player.setFrame(10);
this.hero.player.setTime(0.5);
this.hero.player.playbackRate = 1.5;
```

### Options de `SplaObject`

| Option             | Type      | Valeur par défaut        | Description                                                         |
| ------------------ | --------- | ------------------------ | ------------------------------------------------------------------- |
| `animation`        | `string`  | première animation       | ID ou nom de l'animation initiale                                   |
| `skin`             | `string`  | `"default"`              | ID ou nom du skin initial                                           |
| `loop`             | `boolean` | valeur par défaut du paquet | Surcharge de la boucle transmise au premier appel de `play()`    |
| `autoplay`         | `boolean` | `true`                   | Démarre la lecture dans le constructeur                             |
| `emitEvents`       | `boolean` | `true`                   | Émet les événements de frame lors du premier appel de `play()`      |
| `maxPendingEvents` | `number`  | `256`                    | Taille de la file d'événements du lecteur interne                   |

## Événements d'animation

SpriteLoop émet des événements de frame lorsque la lecture entre dans une frame. Le démarrage d'une animation
émet les événements de la frame 0, la lecture normale émet les événements de chaque frame traversée,
et `setFrame()` ou `setTime()` n'émet que les événements de la frame de destination.

L'émission d'événements est activée par défaut. Pour la désactiver pour une session de lecture :

```javascript
this.hero.play("idle", {
  loop: true,
  emitEvents: false,
});
```

Pour un positionnement direct, `emitEvents` n'affecte que cette opération :

```javascript
this.hero.player.setFrame(10, { emitEvents: false });
this.hero.player.setTime(0.5, { emitEvents: false });
```

`SplaObject` est un Game Object Phaser ; il utilise donc l'
[EventEmitter](https://docs.phaser.io/phaser/concepts/events) intégré : `on()`, `once()`,
`off()` et `emit()`. Les événements de frame sont déclenchés immédiatement lorsque la lecture les atteint.
Chaque événement défini dans l'éditeur est émis deux fois :

1. Sous le nom d'événement exporté, par exemple `'step'`
2. Sous l'événement générique `'spriteloop'` (`SplaEvents.EVENT`)

```javascript
import { SplaEvents } from "spriteloop-phaser";

this.hero.on("step", (event) => {
  console.log(event.name, event.data, event.frameIndex);
});

this.hero.on(SplaEvents.EVENT, (event) => {
  console.log(event.eventName, event.data);
});

this.hero.off("step");
```

Ne réutilisez pas les noms d'événements propres aux Game Objects de Phaser, tels que `'update'` ou
`'destroy'`, comme noms d'événements SpriteLoop. Attachez les écouteurs avant `play()` si vous
avez besoin des événements de la frame 0 ; l'`autoplay` du constructeur peut les émettre avant que `create()`
n'ait fini de brancher les gestionnaires. Utilisez `{ autoplay: false }`, puis `on()`, puis `play()`.

`consumeEvents()` reste disponible lorsque vous souhaitez vider la file manuellement,
à la place (ou en complément) des écouteurs Phaser. L'émission ne vide pas la
file :

```javascript
update() {
    for (const event of this.hero.consumeEvents()) {
        console.log(
            event.name,
            event.data,
            event.animationId,
            event.animationName,
            event.frameIndex,
            event.sourceFrame
        );
    }
}
```

Chaque objet événement contient :

- `name` et `eventName` : le nom de l'événement exporté
- `data` : la chaîne de charge utile de l'événement exporté, ou une chaîne vide
- `animationId` : l'ID exporté de l'animation qui a émis l'événement
- `animationName` : le nom d'affichage de l'animation qui a émis l'événement
- `frameIndex` : l'index de frame (base zéro) dans l'animation exportée
- `sourceFrame` : le numéro de frame d'origine dans l'éditeur

Lorsque la file est pleine, SpriteLoop supprime l'événement le plus ancien, conserve le plus récent
et incrémente `droppedEventCount`. Inspectez l'état de la file via
`getInfo()` :

```javascript
const info = this.hero.getInfo();

console.log(info.pendingEventCount, info.droppedEventCount);
```

## Meshes

Les parties créées avec un mesh dans SpriteLoop (v0.15+) sont affichées sous forme de mesh
déformé. Les positions des sommets de chaque frame et l'ordre de dessin des triangles proviennent du manifeste
`.spla` ; aucune configuration supplémentaire n'est nécessaire — `SplaObject` crée et met à jour automatiquement
les instances de `Mesh2D` lorsque le paquet contient des données de mesh.

Prérequis et comportement :

- Nécessite Phaser `>= 4.2.0` (utilise `Phaser.GameObjects.Mesh2D`) et le moteur de rendu WebGL.
- Avec le moteur de rendu Canvas, ou sur Phaser < 4.2, une partie dotée d'un mesh se rabat sur son image simple
  (non déformée).
- Une partie dotée d'un mesh se rabat également sur son image simple tant qu'une variante ou un mélange d'états de sprite est
  actif, car les coordonnées de texture du mesh appartiennent à l'image propre de la partie.
- Chaque partie dotée d'un mesh est dessinée sous forme de triangles individuels dans l'ordre `triangleOrder` du manifeste
  (la première entrée est dessinée en premier) ; elle n'est donc pas regroupée en lot avec les sprites ordinaires.

Accédez au `Mesh2D` actif d'une partie via `partMeshes` (indexé par l'ID interne
de la partie dans le paquet) :

```javascript
const mesh = this.hero.partMeshes.get(partId);

if (mesh) {
  console.log(mesh.visible, mesh.texture?.key);
}
```

Des fonctions utilitaires de bas niveau sont également exportées pour les outils personnalisés ou les aperçus qui construisent un
`Mesh2D` en dehors de `SplaObject` :

```javascript
import {
  buildMeshIndices,
  createMeshVertexArray,
  writeMeshVertices,
} from "spriteloop-phaser";

const vertices = createMeshVertexArray(part.mesh);
const indices = buildMeshIndices(part.mesh, framePart.triangleOrder);

writeMeshVertices(vertices, part, framePart, localX, localY);
```

- `createMeshVertexArray(mesh)` — tableau plat `x, y, u, v` avec les UV renseignés et les positions à zéro
- `buildMeshIndices(mesh, triangleOrder?)` — tableau d'indices plat `a, b, c, page` pour `Mesh2D`
- `writeMeshVertices(target, part, framePart, x, y, extraRotationDegrees?)` — écrit les positions
  déformées dans un tableau de sommets, dans l'espace local du conteneur (utilise `framePart.vertices` lorsqu'il est présent)

## Transformations des parties

Lisez la transformation actuellement affichée d'une partie à partir de sa clé, de son nom ou de son ID interne :

```javascript
const pivot = this.hero.getPartTransform("right_hand");
const centered = this.hero.getPartTransform("right_hand", { origin: "center" });

console.log(pivot.position.x, pivot.position.y, pivot.rotation);
```

Coordonnées : espace local centré sur le canevas du paquet,
avec des valeurs Y vers le haut dans `position` retourné. Passez `{ origin: 'center' }` pour obtenir
le centre visuel de l'image de la partie plutôt que son pivot défini dans l'éditeur.

## Mélange d'états de sprite

Lorsqu'une frame référence à la fois un état de sprite courant et un état suivant avec
un `stateMix` compris entre `0` et `1`, `SplaObject` effectue un fondu enchaîné entre les images
des variantes résolues pour ces états. Les tables `states` des skins déterminent quelle variante correspond
à chaque ID d'état exporté.

Les surcharges manuelles via `setVariant()` restent prioritaires sur les tables d'états des skins.

## Skins et variantes de parties

Un `SplaObject` sélectionne le skin exporté `default`, sauf si un autre skin est passé
dans les options du constructeur. Le code d'exécution peut changer le skin actif et surcharger
des variantes de parties individuelles :

```javascript
// Applique les variantes de parties et les paramètres de visibilité du skin.
this.hero.setSkin("blue_robot");

// Surcharge une partie après l'application du skin.
this.hero.setVariant("head", "head_helmet");

this.hero.play("idle", { loop: true });
```

Les API de skins et de parties acceptent les clés d'exécution, les noms d'affichage et les ID internes
exportés dans le paquet `.spla`. Les ID exacts sont recherchés en premier, puis les clés, puis les
noms :

```javascript
const changed = this.hero.setSkin(skinIdOrName);
const changed = this.hero.setVariant(partKeyOrName, variantKeyOrName);
const changed = this.hero.clearVariant(partKeyOrName);
this.hero.clearVariants();
```

- `setSkin()` retourne `true` lorsque l'ID ou le nom du skin existe.
- `setVariant()` retourne `true` lorsque la partie est résolue et que la variante correspond
  à une variante appartenant à cette partie. Passez `"default"` (insensible à la casse) pour
  supprimer la surcharge manuelle de cette partie.
- `clearVariant()` retourne `true` lorsque la partie est résolue.
- `clearVariants()` supprime toutes les surcharges manuelles de parties.

L'option **Default** affichée pour une partie dans SpriteLoop n'est normalement pas une variante
exportée. Elle signifie que la partie n'a aucune surcharge manuelle de variante. Utilisez
`setVariant(part, 'default')` ou `clearVariant()` pour sélectionner cet état pour une
partie, et `clearVariants()` pour le rétablir pour toutes les parties.

Les variantes manuelles de parties sont prioritaires sur le skin actif. La suppression d'une surcharge
rétablit la variante sélectionnée par le skin actif, ou l'image de base de la partie lorsque
le skin ne la surcharge pas. Le changement de skin n'efface pas les surcharges
manuelles de parties.

Utilisez `getInfo()` pour découvrir les skins et les animations disponibles dans le
paquet chargé :

```javascript
const info = this.hero.getInfo();

console.log("active skin index", info.skinIndex);

for (const animation of info.animations) {
  console.log(
    animation.id,
    animation.name,
    animation.frameCount,
    animation.fps,
  );
}

for (const skin of info.skins) {
  console.log(skin.id, skin.name);
}
```

## Teinte à l'exécution

Appliquez un multiplicateur RVB sur l'ensemble du personnage, en plus de la teinte définie dans le
paquet `.spla`. La valeur par défaut est le blanc :

```javascript
this.hero.setTint(1, 0.45, 0.45);
this.hero.clearTint();
```

Les canaux de teinte sont limités à la plage `0..1`. Le multiplicateur se combine avec
les données de teinte par frame du paquet avant d'être envoyé au système de teinte de Phaser.

## Analyse manuelle d'un paquet

Vous pouvez analyser des octets `.spla` en dehors du chargeur lorsque vous développez des outils ou des aperçus :

```javascript
import { parseSplaBytes } from "spriteloop-phaser";

const response = await fetch("assets/robot_idle.spla");
const bytes = new Uint8Array(await response.arrayBuffer());
const packageData = parseSplaBytes(bytes, "robot_idle.spla");

console.log(
  packageData.name,
  packageData.animations.map((a) => a.id),
);
```

Le chargeur continue de gérer la création des textures et l'enregistrement dans le cache. L'analyse manuelle
est utile pour les inspecteurs, la validation ou les outils non Phaser.

## Format de paquet `.spla`

Un fichier `.spla` est une archive ZIP exportée par SpriteLoop :

```text
manifest.json
assets/
  part_001.png
  part_002.png
```

`manifest.json` utilise la structure suivante :

```json
{
  "format": "spla",
  "version": 1,
  "canvas": { "width": 512, "height": 512 },
  "parts": [],
  "variants": [],
  "skins": [],
  "states": [],
  "animations": []
}
```

Les parties peuvent contenir un `mesh` (`vertices` avec `x, y, u, v` en pixels de l'image de la partie, et une liste plate
`indices` de triangles). Leurs frames d'animation contiennent alors des `vertices` déformés
(`{ x, y }` par sommet du mesh, en pixels de l'image de la partie) et un `triangleOrder` (ordre de
dessin des triangles). Les valeurs `x`, `y`, `rotation`, `scale` et `skew` de la partie s'appliquent toujours par-dessus.

Les coordonnées du manifeste sont exprimées dans l'espace du canevas. Le plugin les convertit en
espace local du conteneur, centré sur le canevas du paquet, avant d'appliquer les transformations
des parties.

## Compilation

Depuis la racine du dépôt :

```bash
npm install
npm run build
```

Sorties :

```text
dist/spriteloop-phaser.js     # ESM
dist/spriteloop-phaser.cjs    # CommonJS
dist/index.d.ts               # TypeScript declarations
```

Mode surveillance :

```bash
npm run dev
```

Vérification des types uniquement :

```bash
npm run typecheck
```

## Structure du dépôt

```text
src/
  index.ts          Public exports
  SplaPlugin.ts     Phaser global plugin
  SplaFile.ts       Loader file type for .spla
  SplaObject.ts     Renderable game object
  SplaPlayer.ts     Playback and event queue
  SplaPackage.ts    Manifest parser
  SplaMesh.ts       Mesh2D vertex/index helpers
  SplaCache.ts      Custom cache helper
  types.ts          Shared TypeScript types
vite.config.ts      Library build config
tsconfig.json
```

## Résumé de l'API

| Export                          | Description                                                          |
| ------------------------------- | -------------------------------------------------------------------- |
| `SplaPlugin`                    | Plugin global Phaser ; enregistre `this.load.spla()`                 |
| `SplaObject`                    | `Container` qui affiche un paquet chargé                             |
| `SplaObject.partMeshes`         | `Map` d'ID de partie → `Mesh2D` pour les parties dotées d'un mesh    |
| `SplaObject.getPartTransform()` | Lit la transformation actuelle d'une partie                          |
| `SplaPlayer`                    | Contrôleur de lecture autonome                                       |
| `parseSplaBytes()`              | Analyse des octets `.spla` bruts                                     |
| `ensureSplaCache()`             | Garantit l'existence de `game.cache.custom.spla`                     |
| `SplaEvents` / `SPLA_EVENT`     | Nom d'événement générique `'spriteloop'`                             |
| `createMeshVertexArray()`       | Construit un tableau de sommets `Mesh2D` à partir des données de mesh de la partie |
| `buildMeshIndices()`            | Construit un tableau d'indices `Mesh2D` (ordre de dessin facultatif) |
| `writeMeshVertices()`           | Écrit les positions de sommets déformées dans un tableau de sommets  |

API du chargeur après l'enregistrement du plugin :

```javascript
this.load.spla(key, url);
this.load.spla({ key: "hero", url: "hero.spla" });
```

## Limitations actuelles

Par rapport à SpriteLoop pour Defold, ce plugin Phaser n'implémente
actuellement pas :

- le regroupement des textures en atlas entre les parties (chaque PNG devient sa propre texture)
- le rendu des meshes avec le moteur de rendu Canvas (les meshes nécessitent WebGL et Phaser >= 4.2)

Ces points pourront être ajoutés dans de futures versions.

## Projets associés

- [Application SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app)

## Licence

MIT
