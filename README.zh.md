# SpriteLoop Phaser 插件

**语言：** [English](README.md) · [Русский](README.ru.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · 中文 · [日本語](README.ja.md)

[![npm version](https://img.shields.io/badge/npm-v0.2.0-4f7cff?style=for-the-badge)](#安装)

> 如需反馈 SpriteLoop 桌面应用的缺陷或功能请求，请使用
> [SpriteLoop 应用问题追踪器](https://github.com/Balkan-Ram-Games/spriteloop-app/issues)。

SpriteLoop for Phaser 4.2.1 为从 [SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app)
编辑器导出的 `.spla` 动画包提供播放支持。该插件会注册自定义的加载器文件类型、解析包清单（manifest）、
上传部件纹理，并通过 `SplaObject` 渲染动画角色。

## 安装

```bash
npm install spriteloop-phaser
```

Phaser 4 是对等依赖（peer dependency）：

```bash
npm install phaser
```

若要在本仓库中进行本地开发：

```bash
npm install ../spriteloop-phaser
```

## 快速开始

创建游戏时注册全局插件：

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

TypeScript：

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

## 使用方法

在 `preload()` 中加载 `.spla` 包，并在 `create()` 中创建 `SplaObject`。
动画参数可以是导出的动画 ID，也可以是显示名称。优先匹配完全一致的 ID，其次才匹配名称。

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

在场景代码中控制播放：

```javascript
this.hero.play("walk", { loop: true });
this.hero.stop();

// Seek through the underlying player
this.hero.player.setFrame(10);
this.hero.player.setTime(0.5);
this.hero.player.playbackRate = 1.5;
```

### SplaObject 选项

| 选项               | 类型      | 默认值          | 说明                                      |
| ------------------ | --------- | --------------- | ----------------------------------------- |
| `animation`        | `string`  | 第一个动画      | 初始动画 ID 或名称                        |
| `skin`             | `string`  | `"default"`     | 初始皮肤 ID 或名称                        |
| `loop`             | `boolean` | 包内默认值      | 传递给首次 `play()` 调用的循环覆盖设置    |
| `autoplay`         | `boolean` | `true`          | 在构造函数中开始播放                      |
| `emitEvents`       | `boolean` | `true`          | 首次 `play()` 调用时是否触发帧事件        |
| `maxPendingEvents` | `number`  | `256`           | 内部播放器的事件队列大小                  |

## 动画事件

当播放进入某一帧时，SpriteLoop 会触发该帧的事件。启动动画时会触发第 0 帧的事件，
正常播放时会为每个经过的帧触发事件，而 `setFrame()` 或 `setTime()` 只会触发目标帧上的事件。

事件触发默认处于启用状态。可通过以下方式在某次播放会话中禁用：

```javascript
this.hero.play("idle", {
  loop: true,
  emitEvents: false,
});
```

对于直接定位操作，`emitEvents` 仅影响该次操作：

```javascript
this.hero.player.setFrame(10, { emitEvents: false });
this.hero.player.setTime(0.5, { emitEvents: false });
```

`SplaObject` 是 Phaser 游戏对象（Game Object），因此可使用内置的
[EventEmitter](https://docs.phaser.io/phaser/concepts/events)：`on()`、`once()`、
`off()` 和 `emit()`。帧事件会在播放到达该帧时立即触发。
每个在编辑器中创建的事件会被触发两次：

1. 以导出的事件名触发，例如 `'step'`
2. 以通用（catch-all）事件名 `'spriteloop'`（`SplaEvents.EVENT`）触发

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

请勿将 Phaser 自身游戏对象的事件名（如 `'update'` 或 `'destroy'`）用作 SpriteLoop 事件名。
如果需要接收第 0 帧的事件，请在 `play()` 之前添加监听器；构造函数中的 `autoplay`
可能在 `create()` 完成处理函数绑定之前就触发这些事件。
请使用 `{ autoplay: false }`，然后调用 `on()`，最后调用 `play()`。

如果希望手动清空队列（或在 Phaser 监听器之外额外使用），仍可使用 `consumeEvents()`。
触发事件并不会清空队列：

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

每个事件对象包含：

- `name` 和 `eventName`：导出的事件名称
- `data`：导出的事件负载字符串，若无则为空字符串
- `animationId`：触发该事件的动画的导出 ID
- `animationName`：触发该事件的动画的显示名称
- `frameIndex`：导出动画内以零为起点的帧索引
- `sourceFrame`：编辑器中的原始（源）帧编号

当队列已满时，SpriteLoop 会丢弃最旧的事件、保留最新的事件，并递增 `droppedEventCount`。
可通过 `getInfo()` 查看队列状态：

```javascript
const info = this.hero.getInfo();

console.log(info.pendingEventCount, info.droppedEventCount);
```

## 网格（Mesh）

在 SpriteLoop（v0.15+）中使用网格制作的部件，会被渲染为变形网格。每帧的顶点位置和三角形绘制顺序
来自 `.spla` 清单；无需额外设置——当包中包含网格数据时，`SplaObject` 会自动创建并更新
`Mesh2D` 实例。

要求与行为：

- 需要 Phaser `>= 4.2.0`（使用 `Phaser.GameObjects.Mesh2D`）以及 WebGL 渲染器。
- 在 Canvas 渲染器下，或在 Phaser < 4.2 时，带网格的部件会回退为其普通（未变形）图像。
- 当变体（variant）或精灵状态（sprite-state）混合处于激活状态时，带网格的部件同样会回退为其普通图像，
  因为网格纹理坐标属于该部件自身的图像。
- 每个带网格的部件会按清单中的 `triangleOrder`（第一项最先绘制）逐个三角形绘制，
  因此无法与常规精灵合批。

可通过 `partMeshes`（以包中部件的内部 ID 为键）访问某个部件当前的 `Mesh2D`：

```javascript
const mesh = this.hero.partMeshes.get(partId);

if (mesh) {
  console.log(mesh.visible, mesh.texture?.key);
}
```

另外还导出了一些底层辅助函数，可用于自定义工具或预览场景，在 `SplaObject` 之外构建 `Mesh2D`：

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

- `createMeshVertexArray(mesh)` — 生成扁平的 `x, y, u, v` 数组，其中 UV 已填充，位置清零
- `buildMeshIndices(mesh, triangleOrder?)` — 为 `Mesh2D` 生成扁平的 `a, b, c, page` 索引数组
- `writeMeshVertices(target, part, framePart, x, y, extraRotationDegrees?)` — 将变形后的
  位置写入顶点数组（位于容器局部空间；存在 `framePart.vertices` 时使用该数据）

## 部件变换

可通过键（key）、名称或内部 ID 读取任意部件当前渲染的变换：

```javascript
const pivot = this.hero.getPartTransform("right_hand");
const centered = this.hero.getPartTransform("right_hand", { origin: "center" });

console.log(pivot.position.x, pivot.position.y, pivot.rotation);
```

坐标：以包画布中心为原点的局部空间，返回的 `position` 中 Y 轴向上为正。
传入 `{ origin: 'center' }` 可获得部件图像的视觉中心，而非其编辑时设定的枢轴点（pivot）。

## 精灵状态混合

当某一帧同时引用当前精灵状态和下一状态，且 `stateMix` 介于 `0` 和 `1` 之间时，
`SplaObject` 会在这些状态所对应的变体图像之间进行交叉淡化。皮肤的 `states`
映射用于选择每个导出状态 ID 所对应的变体。

手动调用 `setVariant()` 的覆盖设置仍然优先于皮肤的状态映射。

## 皮肤与部件变体

`SplaObject` 默认选择导出的 `default` 皮肤，除非在构造函数选项中传入其他皮肤。
运行时代码可以切换当前皮肤，并覆盖单个部件的变体：

```javascript
// Applies the skin's part variants and visibility settings.
this.hero.setSkin("blue_robot");

// Overrides one part after applying the skin.
this.hero.setVariant("head", "head_helmet");

this.hero.play("idle", { loop: true });
```

皮肤和部件相关 API 接受运行时键、显示名称，以及 `.spla` 包中导出的内部 ID。
优先匹配完全一致的 ID，其次是键，最后是名称：

```javascript
const changed = this.hero.setSkin(skinIdOrName);
const changed = this.hero.setVariant(partKeyOrName, variantKeyOrName);
const changed = this.hero.clearVariant(partKeyOrName);
this.hero.clearVariants();
```

- 当皮肤 ID 或名称存在时，`setSkin()` 返回 `true`。
- 当部件可被解析，且变体可解析为属于该部件的变体时，`setVariant()` 返回 `true`。
  传入 `"default"`（不区分大小写）可清除该部件的手动覆盖。
- 当部件可被解析时，`clearVariant()` 返回 `true`。
- `clearVariants()` 会移除所有部件的手动覆盖。

SpriteLoop 中为部件显示的 **Default** 选项通常并不是导出的变体，
它表示该部件没有手动变体覆盖。请使用 `setVariant(part, 'default')` 或 `clearVariant()`
为单个部件选择此状态，使用 `clearVariants()` 则可为所有部件恢复此状态。

手动设置的部件变体优先于当前皮肤。清除覆盖后，会恢复为当前皮肤所选的变体；
若皮肤未对其进行覆盖，则恢复为该部件的基础图像。切换皮肤不会清除手动设置的部件覆盖。

可使用 `getInfo()` 查看已加载包中可用的皮肤和动画：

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

## 运行时着色（Tint）

可在 `.spla` 包中已设定的着色之上，叠加整个角色的 RGB 乘数。默认值为白色：

```javascript
this.hero.setTint(1, 0.45, 0.45);
this.hero.clearTint();
```

着色通道会被限制在 `0..1` 范围内。该乘数会先与包中每帧的着色数据相结合，
然后再发送给 Phaser 的着色系统。

## 手动解析包

在构建工具或预览功能时，可以在加载器之外解析 `.spla` 字节数据：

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

纹理创建和缓存注册仍由加载器负责。手动解析适用于检查器、校验，或非 Phaser 的工具。

## `.spla` 包格式

`.spla` 文件是由 SpriteLoop 导出的 ZIP 压缩包：

```text
manifest.json
assets/
  part_001.png
  part_002.png
```

`manifest.json` 的结构如下：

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

部件可以带有 `mesh`（其中 `vertices` 为以部件图像像素为单位的 `x, y, u, v`，以及一个扁平的三角形
`indices` 列表）。此时其动画帧会携带变形后的 `vertices`（每个网格顶点对应一个 `{ x, y }`，
以部件图像像素为单位）和 `triangleOrder`（三角形绘制顺序）。部件的 `x`、`y`、`rotation`、`scale`
和 `skew` 仍会叠加应用。

清单中的坐标为画布空间的值。插件会先将其转换为以包画布为中心的容器局部空间，
然后再应用部件变换。

## 构建

在仓库根目录下执行：

```bash
npm install
npm run build
```

输出：

```text
dist/spriteloop-phaser.js     # ESM
dist/spriteloop-phaser.cjs    # CommonJS
dist/index.d.ts               # TypeScript declarations
```

监听模式：

```bash
npm run dev
```

仅进行类型检查：

```bash
npm run typecheck
```

## 目录结构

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

## API 概览

| 导出项                          | 说明                                                |
| ------------------------------- | --------------------------------------------------- |
| `SplaPlugin`                    | Phaser 全局插件；注册 `this.load.spla()`            |
| `SplaObject`                    | 渲染已加载包的 `Container`                          |
| `SplaObject.partMeshes`         | 带网格部件的 部件 ID → `Mesh2D` 的 `Map`            |
| `SplaObject.getPartTransform()` | 读取当前部件变换                                    |
| `SplaPlayer`                    | 独立的播放控制器                                    |
| `parseSplaBytes()`              | 解析原始 `.spla` 字节                               |
| `ensureSplaCache()`             | 确保 `game.cache.custom.spla` 存在                  |
| `SplaEvents` / `SPLA_EVENT`     | 通用事件名 `'spriteloop'`                           |
| `createMeshVertexArray()`       | 根据部件网格数据构建 `Mesh2D` 顶点数组              |
| `buildMeshIndices()`            | 构建 `Mesh2D` 索引数组（可选绘制顺序）              |
| `writeMeshVertices()`           | 将变形后的顶点位置写入顶点数组                      |

插件注册后的加载器 API：

```javascript
this.load.spla(key, url);
this.load.spla({ key: "hero", url: "hero.spla" });
```

## 当前限制

与 SpriteLoop for Defold 相比，此 Phaser 插件目前尚未实现：

- 跨部件的纹理图集打包（每个 PNG 都会成为独立的纹理）
- Canvas 渲染器上的网格渲染（网格需要 WebGL 和 Phaser >= 4.2）

这些功能可能会在未来版本中添加。

## 相关项目

- [SpriteLoop 应用](https://github.com/Balkan-Ram-Games/spriteloop-app)

## 许可证

MIT
