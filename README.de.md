# SpriteLoop für Phaser

**Sprachen:** [English](README.md) · [Русский](README.ru.md) · [Français](README.fr.md) · [Español](README.es.md) · Deutsch · [中文](README.zh.md) · [日本語](README.ja.md)

[![npm version](https://img.shields.io/badge/npm-v0.2.0-4f7cff?style=for-the-badge)](#installation)

> Für Fehler und Feature-Wünsche zur SpriteLoop-Desktop-App nutze bitte den
> [Issue-Tracker der SpriteLoop-App](https://github.com/Balkan-Ram-Games/spriteloop-app/issues).

SpriteLoop für Phaser 4.2.1 ergänzt die Wiedergabe von `.spla`-Animationspaketen, die aus dem
[SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app)-Editor exportiert wurden. Das
Plugin registriert einen eigenen Loader-Dateityp, parst die Paket-Manifeste, lädt
Teiltexturen auf die GPU und rendert animierte Charaktere über `SplaObject`.

## Installation

```bash
npm install spriteloop-phaser
```

Phaser 4 ist eine Peer-Abhängigkeit:

```bash
npm install phaser
```

Für die lokale Entwicklung mit diesem Repository:

```bash
npm install ../spriteloop-phaser
```

## Schnellstart

Registriere das globale Plugin beim Erstellen des Spiels:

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

TypeScript:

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

## Verwendung

Lade ein `.spla`-Paket in `preload()` und erstelle in `create()` ein `SplaObject`.
Als Animationsargument kann entweder die exportierte Animations-ID oder der
Anzeigename übergeben werden. Exakte IDs werden vor Namen abgeglichen.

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

Steuere die Wiedergabe aus dem Szenencode:

```javascript
this.hero.play("walk", { loop: true });
this.hero.stop();

// Seek through the underlying player
this.hero.player.setFrame(10);
this.hero.player.setTime(0.5);
this.hero.player.playbackRate = 1.5;
```

### SplaObject-Optionen

| Option             | Typ       | Standardwert        | Beschreibung                                                  |
| ------------------ | --------- | ------------------- | ------------------------------------------------------------- |
| `animation`        | `string`  | erste Animation     | ID oder Name der Start-Animation                              |
| `skin`             | `string`  | `"default"`         | ID oder Name des Start-Skins                                  |
| `loop`             | `boolean` | Paket-Standardwert  | Loop-Überschreibung, die an den ersten `play()`-Aufruf geht   |
| `autoplay`         | `boolean` | `true`              | Startet die Wiedergabe im Konstruktor                         |
| `emitEvents`       | `boolean` | `true`              | Sendet Frame-Events beim ersten `play()`-Aufruf               |
| `maxPendingEvents` | `number`  | `256`               | Größe der Event-Warteschlange des internen Players            |

## Animations-Events

SpriteLoop sendet Frame-Events, sobald die Wiedergabe in einen Frame eintritt. Beim Start einer
Animation werden die Events von Frame 0 gesendet, bei normaler Wiedergabe die Events jedes
überschrittenen Frames, und `setFrame()` oder `setTime()` sendet nur die Events des Zielframes.

Das Senden von Events ist standardmäßig aktiviert. Für eine Wiedergabesitzung lässt es sich so deaktivieren:

```javascript
this.hero.play("idle", {
  loop: true,
  emitEvents: false,
});
```

Bei direkter Positionierung betrifft `emitEvents` nur den jeweiligen Vorgang:

```javascript
this.hero.player.setFrame(10, { emitEvents: false });
this.hero.player.setTime(0.5, { emitEvents: false });
```

`SplaObject` ist ein Phaser-Game-Object und nutzt daher den eingebauten
[EventEmitter](https://docs.phaser.io/phaser/concepts/events): `on()`, `once()`,
`off()` und `emit()`. Frame-Events werden sofort ausgelöst, wenn die Wiedergabe sie erreicht.
Jedes im Editor angelegte Event wird zweimal gesendet:

1. Unter dem exportierten Event-Namen, zum Beispiel `'step'`
2. Unter dem Sammel-Event `'spriteloop'` (`SplaEvents.EVENT`)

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

Verwende die eigenen Event-Namen von Phasers Game Objects wie `'update'` oder
`'destroy'` nicht als SpriteLoop-Event-Namen. Registriere Listener vor `play()`, wenn du
Events von Frame 0 benötigst; der Konstruktor-`autoplay` kann diese senden, bevor `create()`
die Handler fertig angebunden hat. Verwende `{ autoplay: false }`, dann `on()` und danach `play()`.

`consumeEvents()` steht weiterhin zur Verfügung, wenn du die Warteschlange manuell leeren möchtest,
statt (oder zusätzlich zu) Phaser-Listenern. Das Senden leert die Warteschlange nicht:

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

Jedes Event-Objekt enthält:

- `name` und `eventName`: der exportierte Event-Name
- `data`: der exportierte Event-Payload-String oder ein leerer String
- `animationId`: die exportierte ID der Animation, die das Event gesendet hat
- `animationName`: der Anzeigename der Animation, die das Event gesendet hat
- `frameIndex`: der nullbasierte Frame-Index innerhalb der exportierten Animation
- `sourceFrame`: die ursprüngliche Frame-Nummer im Editor bzw. in der Quelle

Ist die Warteschlange voll, verwirft SpriteLoop das älteste Event, behält das neueste
und erhöht `droppedEventCount`. Den Zustand der Warteschlange kannst du über
`getInfo()` abfragen:

```javascript
const info = this.hero.getInfo();

console.log(info.pendingEventCount, info.droppedEventCount);
```

## Meshes

Teile, die in SpriteLoop (v0.15+) mit einem Mesh erstellt wurden, werden als verformtes
Mesh gerendert. Die Vertex-Positionen pro Frame und die Zeichenreihenfolge der Dreiecke stammen aus dem
`.spla`-Manifest; es ist keine zusätzliche Einrichtung nötig – `SplaObject` erstellt und aktualisiert
`Mesh2D`-Instanzen automatisch, wenn das Paket Mesh-Daten enthält.

Voraussetzungen und Verhalten:

- Erfordert Phaser `>= 4.2.0` (nutzt `Phaser.GameObjects.Mesh2D`) und den WebGL-Renderer.
- Mit dem Canvas-Renderer oder unter Phaser < 4.2 fällt ein Teil mit Mesh auf sein einfaches
  (unverformtes) Bild zurück.
- Ein Teil mit Mesh fällt außerdem auf sein einfaches Bild zurück, solange eine Variante oder eine Sprite-State-Mischung
  aktiv ist, da die Mesh-Texturkoordinaten zum eigenen Bild des Teils gehören.
- Jedes Teil mit Mesh wird als einzelne Dreiecke in der `triangleOrder` des Manifests gezeichnet
  (der erste Eintrag wird zuerst gezeichnet) und wird daher nicht mit regulären Sprites gebatcht.

Auf das aktive `Mesh2D` eines Teils greifst du über `partMeshes` zu (Schlüssel ist die interne
ID des Teils aus dem Paket):

```javascript
const mesh = this.hero.partMeshes.get(partId);

if (mesh) {
  console.log(mesh.visible, mesh.texture?.key);
}
```

Außerdem werden Low-Level-Hilfsfunktionen exportiert, für eigene Tools oder Vorschauen, die ein
`Mesh2D` außerhalb von `SplaObject` aufbauen:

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

- `createMeshVertexArray(mesh)` — flaches `x, y, u, v`-Array mit befüllten UVs und auf null gesetzten Positionen
- `buildMeshIndices(mesh, triangleOrder?)` — flaches `a, b, c, page`-Index-Array für `Mesh2D`
- `writeMeshVertices(target, part, framePart, x, y, extraRotationDegrees?)` — schreibt verformte
  Positionen im lokalen Container-Raum in ein Vertex-Array (verwendet `framePart.vertices`, sofern vorhanden)

## Teiletransformationen

Lies die aktuell gerenderte Transformation eines beliebigen Teils per Key, Name oder interner ID aus:

```javascript
const pivot = this.hero.getPartTransform("right_hand");
const centered = this.hero.getPartTransform("right_hand", { origin: "center" });

console.log(pivot.position.x, pivot.position.y, pivot.rotation);
```

Koordinaten: lokaler Raum, zentriert auf der Paket-Canvas,
mit Y-aufwärts-Werten in der zurückgegebenen `position`. Übergib `{ origin: 'center' }`, um
stattdessen den visuellen Mittelpunkt des Teilbilds statt seines im Editor festgelegten Pivots zu erhalten.

## Sprite-State-Mischung

Verweist ein Frame sowohl auf einen aktuellen Sprite-State als auch auf einen nächsten State mit
`stateMix` zwischen `0` und `1`, blendet `SplaObject` zwischen den aufgelösten
Variantenbildern dieser States über. Die `states`-Maps eines Skins legen fest, welche Variante zu
welcher exportierten State-ID gehört.

Manuelle `setVariant()`-Überschreibungen haben weiterhin Vorrang vor den State-Maps des Skins.

## Skins und Teilvarianten

Ein `SplaObject` wählt den exportierten `default`-Skin, sofern in den Konstruktor-Optionen
kein anderer Skin übergeben wird. Der Laufzeitcode kann den aktiven Skin wechseln und
einzelne Teilvarianten überschreiben:

```javascript
// Applies the skin's part variants and visibility settings.
this.hero.setSkin("blue_robot");

// Overrides one part after applying the skin.
this.hero.setVariant("head", "head_helmet");

this.hero.play("idle", { loop: true });
```

Die Skin- und Teil-APIs akzeptieren Laufzeit-Keys, Anzeigenamen und die internen IDs,
die im `.spla`-Paket exportiert sind. Exakte IDs werden zuerst abgeglichen, danach Keys, dann
Namen:

```javascript
const changed = this.hero.setSkin(skinIdOrName);
const changed = this.hero.setVariant(partKeyOrName, variantKeyOrName);
const changed = this.hero.clearVariant(partKeyOrName);
this.hero.clearVariants();
```

- `setSkin()` gibt `true` zurück, wenn die Skin-ID bzw. der Skin-Name existiert.
- `setVariant()` gibt `true` zurück, wenn das Teil aufgelöst wird und die Variante zu einer
  Variante dieses Teils aufgelöst wird. Übergib `"default"` (Groß-/Kleinschreibung egal), um
  die manuelle Überschreibung dieses Teils aufzuheben.
- `clearVariant()` gibt `true` zurück, wenn das Teil aufgelöst wird.
- `clearVariants()` entfernt jede manuelle Teilüberschreibung.

Die in SpriteLoop für ein Teil angezeigte Option **Default** ist normalerweise keine exportierte
Variante. Sie bedeutet, dass das Teil keine manuelle Variantenüberschreibung hat. Verwende
`setVariant(part, 'default')` oder `clearVariant()`, um diesen Zustand für ein einzelnes
Teil zu wählen, und `clearVariants()`, um ihn für alle Teile wiederherzustellen.

Manuelle Teilvarianten haben Vorrang vor dem aktiven Skin. Das Aufheben einer Überschreibung
stellt die vom aktiven Skin gewählte Variante wieder her, bzw. das Basisbild des Teils, wenn
der Skin es nicht überschreibt. Ein Skin-Wechsel hebt manuelle Teilüberschreibungen nicht auf.

Mit `getInfo()` ermittelst du die im geladenen Paket verfügbaren Skins und Animationen:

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

## Laufzeit-Tint

Wende einen RGB-Multiplikator auf den gesamten Charakter an, zusätzlich zum im
`.spla`-Paket festgelegten Tint. Der Standardwert ist Weiß:

```javascript
this.hero.setTint(1, 0.45, 0.45);
this.hero.clearTint();
```

Die Tint-Kanäle werden auf den Bereich `0..1` begrenzt. Der Multiplikator wird mit den
Tint-Daten pro Frame aus dem Paket kombiniert, bevor er an Phasers Tint-System übergeben wird.

## Manuelles Parsen von Paketen

Du kannst `.spla`-Bytes auch außerhalb des Loaders parsen, etwa beim Bau von Tools oder Vorschauen:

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

Der Loader übernimmt weiterhin die Texturerstellung und die Registrierung im Cache. Manuelles Parsen
ist nützlich für Inspektoren, Validierung oder Tools ohne Phaser.

## Das `.spla`-Paketformat

Eine `.spla`-Datei ist ein ZIP-Archiv, das von SpriteLoop exportiert wird:

```text
manifest.json
assets/
  part_001.png
  part_002.png
```

`manifest.json` verwendet:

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

Teile können ein `mesh` enthalten (`vertices` mit `x, y, u, v` in Pixeln des Teilbilds sowie eine flache
Dreiecks-Liste `indices`). Ihre Animations-Frames enthalten dann verformte `vertices`
(`{ x, y }` pro Mesh-Vertex, in Pixeln des Teilbilds) und eine `triangleOrder` (Zeichenreihenfolge
der Dreiecke). `x`, `y`, `rotation`, `scale` und `skew` des Teils werden weiterhin zusätzlich angewendet.

Koordinaten im Manifest sind Werte im Canvas-Raum. Das Plugin wandelt sie in den
lokalen Container-Raum um, der auf der Paket-Canvas zentriert ist, bevor die
Teiltransformationen angewendet werden.

## Build

Im Stammverzeichnis des Repositorys:

```bash
npm install
npm run build
```

Ausgaben:

```text
dist/spriteloop-phaser.js     # ESM
dist/spriteloop-phaser.cjs    # CommonJS
dist/index.d.ts               # TypeScript declarations
```

Watch-Modus:

```bash
npm run dev
```

Nur Typprüfung:

```bash
npm run typecheck
```

## Struktur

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

## API-Übersicht

| Export                          | Beschreibung                                                          |
| ------------------------------- | --------------------------------------------------------------------- |
| `SplaPlugin`                    | Globales Phaser-Plugin; registriert `this.load.spla()`                |
| `SplaObject`                    | `Container`, der ein geladenes Paket rendert                          |
| `SplaObject.partMeshes`         | `Map` von Teil-ID → `Mesh2D` für Teile mit Mesh                       |
| `SplaObject.getPartTransform()` | Liest die aktuelle Teiletransformation                                |
| `SplaPlayer`                    | Eigenständiger Wiedergabe-Controller                                  |
| `parseSplaBytes()`              | Parst rohe `.spla`-Bytes                                              |
| `ensureSplaCache()`             | Stellt sicher, dass `game.cache.custom.spla` existiert                |
| `SplaEvents` / `SPLA_EVENT`     | Sammel-Event-Name `'spriteloop'`                                      |
| `createMeshVertexArray()`       | Erzeugt ein `Mesh2D`-Vertex-Array aus den Mesh-Daten eines Teils      |
| `buildMeshIndices()`            | Erzeugt ein `Mesh2D`-Index-Array (optionale Zeichenreihenfolge)       |
| `writeMeshVertices()`           | Schreibt verformte Vertex-Positionen in ein Vertex-Array              |

Loader-API nach der Plugin-Registrierung:

```javascript
this.load.spla(key, url);
this.load.spla({ key: "hero", url: "hero.spla" });
```

## Aktuelle Einschränkungen

Im Vergleich zu SpriteLoop für Defold implementiert dieses Phaser-Plugin derzeit
nicht:

- Texture-Atlas-Packing über mehrere Teile hinweg (jedes PNG wird zu einer eigenen Textur)
- Mesh-Rendering mit dem Canvas-Renderer (Meshes benötigen WebGL und Phaser >= 4.2)

Diese Bereiche könnten in zukünftigen Releases hinzukommen.

## Verwandte Projekte

- [SpriteLoop app](https://github.com/Balkan-Ram-Games/spriteloop-app)

## Lizenz

MIT
