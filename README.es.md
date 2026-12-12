# SpriteLoop para Phaser

**Idiomas:** [English](README.md) · [Русский](README.ru.md) · [Français](README.fr.md) · Español · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md)

[![npm version](https://img.shields.io/badge/npm-v0.2.0-4f7cff?style=for-the-badge)](#instalación)

> Para errores y solicitudes de funciones de la aplicación de escritorio SpriteLoop, usa el
> [rastreador de incidencias de la aplicación SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app/issues).

SpriteLoop para Phaser 4.2.1 añade la reproducción de paquetes de animación `.spla` exportados desde
el editor [SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app). El
plugin registra un tipo de archivo personalizado del cargador, analiza los manifiestos de los paquetes, sube
las texturas de las partes y renderiza personajes animados mediante `SplaObject`.

## Instalación

```bash
npm install spriteloop-phaser
```

Phaser 4 es una dependencia entre pares (peer dependency):

```bash
npm install phaser
```

Para desarrollo local con este repositorio:

```bash
npm install ../spriteloop-phaser
```

## Inicio rápido

Registra el plugin global al crear el juego:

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

## Uso

Carga un paquete `.spla` en `preload()` y crea un `SplaObject` en `create()`.
El argumento de animación puede ser el ID de animación exportado o el nombre
visible. Los ID exactos tienen prioridad sobre los nombres.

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

Controla la reproducción desde el código de la escena:

```javascript
this.hero.play("walk", { loop: true });
this.hero.stop();

// Seek through the underlying player
this.hero.player.setFrame(10);
this.hero.player.setTime(0.5);
this.hero.player.playbackRate = 1.5;
```

### Opciones de SplaObject

| Opción             | Tipo      | Valor por defecto        | Descripción                                                   |
| ------------------ | --------- | ------------------------ | ------------------------------------------------------------- |
| `animation`        | `string`  | primera animación        | ID o nombre de la animación inicial                           |
| `skin`             | `string`  | `"default"`              | ID o nombre del skin inicial                                  |
| `loop`             | `boolean` | valor por defecto del paquete | Sobrescritura de bucle que se pasa a la primera llamada a `play()` |
| `autoplay`         | `boolean` | `true`                   | Inicia la reproducción en el constructor                      |
| `emitEvents`       | `boolean` | `true`                   | Emite eventos de fotograma en la primera llamada a `play()`   |
| `maxPendingEvents` | `number`  | `256`                    | Tamaño de la cola de eventos del reproductor interno          |

## Eventos de animación

SpriteLoop emite eventos de fotograma cuando la reproducción entra en un fotograma. Al iniciar una animación
se emiten los eventos del fotograma 0, la reproducción normal emite los eventos de cada fotograma cruzado,
y `setFrame()` o `setTime()` emiten únicamente los eventos del fotograma de destino.

La emisión de eventos está activada por defecto. Desactívala para una sesión de reproducción con:

```javascript
this.hero.play("idle", {
  loop: true,
  emitEvents: false,
});
```

Para el posicionamiento directo, `emitEvents` afecta solo a esa operación:

```javascript
this.hero.player.setFrame(10, { emitEvents: false });
this.hero.player.setTime(0.5, { emitEvents: false });
```

`SplaObject` es un Game Object de Phaser, por lo que usa el
[EventEmitter](https://docs.phaser.io/phaser/concepts/events) integrado: `on()`, `once()`,
`off()` y `emit()`. Los eventos de fotograma se disparan inmediatamente cuando la reproducción los alcanza.
Cada evento definido se emite dos veces:

1. Con el nombre de evento exportado, por ejemplo `'step'`
2. Con el nombre general `'spriteloop'` (`SplaEvents.EVENT`)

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

No reutilices los nombres de eventos propios de los Game Objects de Phaser, como `'update'` o
`'destroy'`, como nombres de eventos de SpriteLoop. Añade los listeners antes de `play()` si
necesitas los eventos del fotograma 0; el `autoplay` del constructor puede emitirlos antes de que
`create()` termine de conectar los manejadores. Usa `{ autoplay: false }`, luego `on()` y después `play()`.

`consumeEvents()` sigue disponible cuando quieres vaciar la cola manualmente
en lugar de (o además de) usar los listeners de Phaser. Emitir no vacía la
cola:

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

Cada objeto de evento contiene:

- `name` y `eventName`: el nombre del evento exportado
- `data`: la cadena de carga útil del evento exportado, o una cadena vacía
- `animationId`: el ID exportado de la animación que emitió el evento
- `animationName`: el nombre visible de la animación que emitió el evento
- `frameIndex`: el índice de fotograma (base cero) dentro de la animación exportada
- `sourceFrame`: el número de fotograma original del editor/origen

Cuando la cola está llena, SpriteLoop descarta el evento más antiguo, conserva el más
reciente e incrementa `droppedEventCount`. Consulta el estado de la cola mediante
`getInfo()`:

```javascript
const info = this.hero.getInfo();

console.log(info.pendingEventCount, info.droppedEventCount);
```

## Mallas (meshes)

Las partes que se crearon con una malla en SpriteLoop (v0.15+) se renderizan como una malla
deformada. Las posiciones de los vértices por fotograma y el orden de dibujo de los triángulos provienen del
manifiesto `.spla`; no se necesita ninguna configuración adicional: `SplaObject` crea y actualiza las instancias de `Mesh2D`
automáticamente cuando el paquete incluye datos de malla.

Requisitos y comportamiento:

- Requiere Phaser `>= 4.2.0` (usa `Phaser.GameObjects.Mesh2D`) y el renderizador WebGL.
- Con el renderizador Canvas, o en Phaser < 4.2, una parte con malla recurre a su imagen simple
  (sin deformar).
- Una parte con malla también recurre a su imagen simple mientras hay una variante o una mezcla de estados de sprite
  activa, porque las coordenadas de textura de la malla pertenecen a la propia imagen de la parte.
- Cada parte con malla se dibuja como triángulos individuales según el `triangleOrder` del manifiesto
  (la primera entrada se dibuja primero), por lo que no se agrupa en lotes con los sprites normales.

Accede al `Mesh2D` activo de una parte mediante `partMeshes` (indexado por el ID interno
de la parte en el paquete):

```javascript
const mesh = this.hero.partMeshes.get(partId);

if (mesh) {
  console.log(mesh.visible, mesh.texture?.key);
}
```

También se exportan utilidades de bajo nivel para herramientas personalizadas o previsualizaciones que construyen un
`Mesh2D` fuera de `SplaObject`:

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

- `createMeshVertexArray(mesh)` — array plano `x, y, u, v` con las UV rellenadas y las posiciones a cero
- `buildMeshIndices(mesh, triangleOrder?)` — array plano de índices `a, b, c, page` para `Mesh2D`
- `writeMeshVertices(target, part, framePart, x, y, extraRotationDegrees?)` — escribe las posiciones
  deformadas en un array de vértices en el espacio local del contenedor (usa `framePart.vertices` cuando está presente)

## Transformaciones de partes

Lee la transformación renderizada actual de cualquier parte por clave, nombre o ID interno:

```javascript
const pivot = this.hero.getPartTransform("right_hand");
const centered = this.hero.getPartTransform("right_hand", { origin: "center" });

console.log(pivot.position.x, pivot.position.y, pivot.rotation);
```

Coordenadas: espacio local centrado en el lienzo del paquete,
con valores Y hacia arriba en el `position` devuelto. Pasa `{ origin: 'center' }` para obtener
el centro visual de la imagen de la parte en lugar de su pivote definido.

## Mezcla de estados de sprite

Cuando un fotograma hace referencia tanto a un estado de sprite actual como a un estado siguiente, con
`stateMix` entre `0` y `1`, `SplaObject` hace un fundido cruzado entre las imágenes de
variante resueltas para esos estados. Los mapas `states` de los skins seleccionan qué variante pertenece
a cada ID de estado exportado.

Las sobrescrituras manuales de `setVariant()` siguen teniendo prioridad sobre los mapas de estados del skin.

## Skins y variantes de partes

Un `SplaObject` selecciona el skin exportado `default` a menos que se pase otro skin
en las opciones del constructor. El código en tiempo de ejecución puede cambiar el skin activo y sobrescribir
variantes de partes individuales:

```javascript
// Applies the skin's part variants and visibility settings.
this.hero.setSkin("blue_robot");

// Overrides one part after applying the skin.
this.hero.setVariant("head", "head_helmet");

this.hero.play("idle", { loop: true });
```

Las API de skins y partes aceptan claves de ejecución, nombres visibles y los ID internos
exportados en el paquete `.spla`. Primero se buscan los ID exactos, después las claves y luego los
nombres:

```javascript
const changed = this.hero.setSkin(skinIdOrName);
const changed = this.hero.setVariant(partKeyOrName, variantKeyOrName);
const changed = this.hero.clearVariant(partKeyOrName);
this.hero.clearVariants();
```

- `setSkin()` devuelve `true` cuando el ID o nombre del skin existe.
- `setVariant()` devuelve `true` cuando la parte se resuelve y la variante corresponde
  a una variante que pertenece a esa parte. Pasa `"default"` (sin distinguir mayúsculas de minúsculas) para
  eliminar la sobrescritura manual de esa parte.
- `clearVariant()` devuelve `true` cuando la parte se resuelve.
- `clearVariants()` elimina todas las sobrescrituras manuales de partes.

La opción **Default** que se muestra para una parte en SpriteLoop normalmente no es una variante
exportada. Significa que la parte no tiene ninguna sobrescritura manual de variante. Usa
`setVariant(part, 'default')` o `clearVariant()` para seleccionar este estado en una
parte, y `clearVariants()` para restaurarlo en todas las partes.

Las variantes manuales de partes tienen prioridad sobre el skin activo. Al eliminar una sobrescritura se
restaura la variante seleccionada por el skin activo, o la imagen base de la parte cuando
el skin no la sobrescribe. Cambiar de skin no elimina las sobrescrituras manuales
de partes.

Usa `getInfo()` para descubrir los skins y animaciones disponibles en el
paquete cargado:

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

## Tinte en tiempo de ejecución

Aplica un multiplicador RGB a todo el personaje sobre el tinte definido en el
paquete `.spla`. El valor por defecto es blanco:

```javascript
this.hero.setTint(1, 0.45, 0.45);
this.hero.clearTint();
```

Los canales de tinte se limitan al rango `0..1`. El multiplicador se combina con
los datos de tinte por fotograma del paquete antes de enviarse al sistema de tintes de Phaser.

## Análisis manual de paquetes

Puedes analizar bytes `.spla` fuera del cargador al crear herramientas o previsualizaciones:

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

El cargador sigue encargándose de la creación de texturas y del registro en la caché.
El análisis manual es útil para inspectores, validación o herramientas ajenas a Phaser.

## Formato de paquete `.spla`

Un archivo `.spla` es un archivo ZIP exportado por SpriteLoop:

```text
manifest.json
assets/
  part_001.png
  part_002.png
```

`manifest.json` usa:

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

Las partes pueden incluir una `mesh` (`vertices` con `x, y, u, v` en píxeles de la imagen de la parte, y una
lista plana de `indices` de triángulos). Sus fotogramas de animación entonces incluyen `vertices` deformados
(`{ x, y }` por cada vértice de la malla, en píxeles de la imagen de la parte) y un `triangleOrder` (orden de
dibujo de los triángulos). Los valores `x`, `y`, `rotation`, `scale` y `skew` de la parte se siguen aplicando encima.

Las coordenadas del manifiesto son valores en el espacio del lienzo. El plugin las convierte al
espacio local del contenedor, centrado en el lienzo del paquete, antes de aplicar las
transformaciones de las partes.

## Compilación

Desde la raíz del repositorio:

```bash
npm install
npm run build
```

Resultados:

```text
dist/spriteloop-phaser.js     # ESM
dist/spriteloop-phaser.cjs    # CommonJS
dist/index.d.ts               # TypeScript declarations
```

Modo de observación (watch):

```bash
npm run dev
```

Solo comprobación de tipos:

```bash
npm run typecheck
```

## Estructura del proyecto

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

## Resumen de la API

| Exportación                     | Descripción                                                          |
| ------------------------------- | -------------------------------------------------------------------- |
| `SplaPlugin`                    | Plugin global de Phaser; registra `this.load.spla()`                 |
| `SplaObject`                    | `Container` que renderiza un paquete cargado                         |
| `SplaObject.partMeshes`         | `Map` de ID de parte → `Mesh2D` para las partes con malla            |
| `SplaObject.getPartTransform()` | Lee la transformación actual de una parte                            |
| `SplaPlayer`                    | Controlador de reproducción independiente                            |
| `parseSplaBytes()`              | Analiza bytes `.spla` sin procesar                                   |
| `ensureSplaCache()`             | Garantiza que exista `game.cache.custom.spla`                        |
| `SplaEvents` / `SPLA_EVENT`     | Nombre de evento general `'spriteloop'`                              |
| `createMeshVertexArray()`       | Construye un array de vértices de `Mesh2D` a partir de los datos de malla de la parte |
| `buildMeshIndices()`            | Construye un array de índices de `Mesh2D` (orden de dibujo opcional) |
| `writeMeshVertices()`           | Escribe las posiciones de vértices deformados en un array de vértices |

API del cargador tras registrar el plugin:

```javascript
this.load.spla(key, url);
this.load.spla({ key: "hero", url: "hero.spla" });
```

## Limitaciones actuales

En comparación con SpriteLoop para Defold, este plugin de Phaser actualmente no
implementa:

- empaquetado de atlas de texturas entre partes (cada PNG se convierte en su propia textura)
- renderizado de mallas en el renderizador Canvas (las mallas necesitan WebGL y Phaser >= 4.2)

Es posible que estas áreas se añadan en versiones futuras.

## Proyectos relacionados

- [Aplicación SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app)

## Licencia

MIT
