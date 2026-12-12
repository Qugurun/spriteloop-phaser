# SpriteLoop for Phaser

**言語：** [English](README.md) · [Русский](README.ru.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · 日本語

[![npm version](https://img.shields.io/badge/npm-v0.2.0-4f7cff?style=for-the-badge)](#インストール)

> SpriteLoop デスクトップアプリのバグ報告や機能リクエストは、
> [SpriteLoop app issue tracker](https://github.com/Balkan-Ram-Games/spriteloop-app/issues) をご利用ください。

SpriteLoop for Phaser 4.2.1 は、[SpriteLoop](https://github.com/Balkan-Ram-Games/spriteloop-app)
エディターからエクスポートした `.spla` アニメーションパッケージの再生機能を追加します。
このプラグインはカスタムのローダーファイルタイプを登録し、パッケージのマニフェストを解析し、
パーツテクスチャをアップロードして、`SplaObject` を通じてアニメーションするキャラクターを描画します。

## インストール

```bash
npm install spriteloop-phaser
```

Phaser 4 は peer dependency です：

```bash
npm install phaser
```

このリポジトリを使ってローカルで開発する場合：

```bash
npm install ../spriteloop-phaser
```

## クイックスタート

ゲームの作成時にグローバルプラグインを登録します：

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

## 使い方

`preload()` で `.spla` パッケージを読み込み、`create()` で `SplaObject` を作成します。
animation 引数には、エクスポートされたアニメーション ID と表示名のどちらも指定できます。
ID が完全一致するものが、名前よりも先に照合されます。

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

シーンのコードから再生を制御します：

```javascript
this.hero.play("walk", { loop: true });
this.hero.stop();

// Seek through the underlying player
this.hero.player.setFrame(10);
this.hero.player.setTime(0.5);
this.hero.player.playbackRate = 1.5;
```

### SplaObject のオプション

| オプション         | 型        | デフォルト                | 説明                                                  |
| ------------------ | --------- | ------------------------- | ----------------------------------------------------- |
| `animation`        | `string`  | 最初のアニメーション      | 初期アニメーションの ID または名前                    |
| `skin`             | `string`  | `"default"`               | 初期スキンの ID または名前                            |
| `loop`             | `boolean` | パッケージのデフォルト    | 最初の `play()` 呼び出しに渡されるループの上書き設定  |
| `autoplay`         | `boolean` | `true`                    | コンストラクターで再生を開始する                      |
| `emitEvents`       | `boolean` | `true`                    | 最初の `play()` 呼び出しでフレームイベントを発行する  |
| `maxPendingEvents` | `number`  | `256`                     | 内部プレイヤーのイベントキューのサイズ                |

## アニメーションイベント

SpriteLoop は、再生がフレームに入った時点でフレームイベントを発行します。
アニメーションを開始するとフレーム 0 のイベントが発行され、通常の再生では通過したすべてのフレームのイベントが発行されます。
`setFrame()` や `setTime()` では、移動先のフレームのイベントのみが発行されます。

イベントの発行はデフォルトで有効です。再生セッション単位で無効にするには、次のようにします：

```javascript
this.hero.play("idle", {
  loop: true,
  emitEvents: false,
});
```

直接位置を指定する場合、`emitEvents` はその操作にのみ影響します：

```javascript
this.hero.player.setFrame(10, { emitEvents: false });
this.hero.player.setTime(0.5, { emitEvents: false });
```

`SplaObject` は Phaser の Game Object なので、組み込みの
[EventEmitter](https://docs.phaser.io/phaser/concepts/events)（`on()`、`once()`、
`off()`、`emit()`）を使用します。フレームイベントは、再生がそのフレームに到達した時点で即座に発行されます。
作成されたイベントは、それぞれ 2 回発行されます：

1. エクスポートされたイベント名で発行（例：`'step'`）
2. すべてのイベントを受け取る `'spriteloop'`（`SplaEvents.EVENT`）で発行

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

`'update'` や `'destroy'` など、Phaser 自身の Game Object のイベント名を SpriteLoop のイベント名として再利用しないでください。
フレーム 0 のイベントが必要な場合は、`play()` の前にリスナーを登録してください。コンストラクターの `autoplay` では、
`create()` でハンドラーの接続が完了する前にそれらのイベントが発行される可能性があります。
`{ autoplay: false }` を指定し、`on()` を呼んでから `play()` を呼び出してください。

Phaser のリスナーの代わりに（またはそれに加えて）キューを手動で取り出したい場合は、引き続き
`consumeEvents()` を使用できます。イベントを発行してもキューは空になりません：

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

各イベントオブジェクトには次の項目が含まれます：

- `name` と `eventName`：エクスポートされたイベント名
- `data`：エクスポートされたイベントのペイロード文字列。ない場合は空文字列
- `animationId`：イベントを発行したアニメーションのエクスポート済み ID
- `animationName`：イベントを発行したアニメーションの表示名
- `frameIndex`：エクスポートされたアニメーション内での 0 始まりのフレームインデックス
- `sourceFrame`：エディター上の元のフレーム番号

キューが満杯になると、SpriteLoop は最も古いイベントを破棄して最新のイベントを保持し、
`droppedEventCount` を加算します。キューの状態は `getInfo()` で確認できます：

```javascript
const info = this.hero.getInfo();

console.log(info.pendingEventCount, info.droppedEventCount);
```

## メッシュ

SpriteLoop (v0.15+) でメッシュを設定して作成したパーツは、変形したメッシュとして描画されます。
フレームごとの頂点位置と三角形の描画順序は `.spla` マニフェストから取得されます。追加のセットアップは不要です。
パッケージにメッシュデータが含まれている場合、`SplaObject` が `Mesh2D` インスタンスを自動的に作成・更新します。

要件と動作：

- Phaser `>= 4.2.0`（`Phaser.GameObjects.Mesh2D` を使用）と WebGL レンダラーが必要です。
- Canvas レンダラーを使用している場合や Phaser が 4.2 未満の場合、メッシュ化されたパーツは通常の
  （変形しない）画像にフォールバックします。
- バリアントまたはスプライトステートのミックスが有効な間も、メッシュ化されたパーツは通常の画像にフォールバックします。
  これは、メッシュのテクスチャ座標がそのパーツ自身の画像に属しているためです。
- メッシュ化された各パーツは、マニフェストの `triangleOrder` の順（最初のエントリが最初に描画）に個別の三角形として描画されるため、
  通常のスプライトとはバッチ処理されません。

パーツに対応する実際の `Mesh2D` には、`partMeshes`（パッケージ内のパーツの内部 ID をキーとするマップ）からアクセスできます：

```javascript
const mesh = this.hero.partMeshes.get(partId);

if (mesh) {
  console.log(mesh.visible, mesh.texture?.key);
}
```

`SplaObject` の外部で `Mesh2D` を構築するカスタムツールやプレビュー向けに、低レベルのヘルパーもエクスポートされています：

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

- `createMeshVertexArray(mesh)` — UV が設定され、位置がゼロで初期化された、`x, y, u, v` のフラットな配列
- `buildMeshIndices(mesh, triangleOrder?)` — `Mesh2D` 用の、`a, b, c, page` のフラットなインデックス配列
- `writeMeshVertices(target, part, framePart, x, y, extraRotationDegrees?)` — 変形後の位置を、
  コンテナのローカル空間で頂点配列に書き込みます（`framePart.vertices` がある場合はそれを使用）

## パーツのトランスフォーム

任意のパーツの現在の描画トランスフォームを、キー、名前、または内部 ID で取得できます：

```javascript
const pivot = this.hero.getPartTransform("right_hand");
const centered = this.hero.getPartTransform("right_hand", { origin: "center" });

console.log(pivot.position.x, pivot.position.y, pivot.rotation);
```

座標系：パッケージのキャンバスの中心を原点とするローカル空間で、
返される `position` の値は Y 軸が上向きです。`{ origin: 'center' }` を渡すと、
作成時のピボットではなく、パーツ画像の見た目上の中心が返されます。

## スプライトステートのミックス

フレームが現在のスプライトステートと次のステートの両方を参照し、`stateMix` が `0` から `1` の間にある場合、
`SplaObject` はそれらのステートに対応して解決されたバリアント画像の間でクロスフェードします。
スキンの `states` マップによって、エクスポートされた各ステート ID にどのバリアントが対応するかが決まります。

手動の `setVariant()` による上書きは、引き続きスキンのステートマップより優先されます。

## スキンとパーツのバリアント

`SplaObject` は、コンストラクターのオプションで別のスキンが指定されない限り、エクスポートされた `default` スキンを選択します。
実行時のコードから、アクティブなスキンを変更したり、個々のパーツのバリアントを上書きしたりできます：

```javascript
// Applies the skin's part variants and visibility settings.
this.hero.setSkin("blue_robot");

// Overrides one part after applying the skin.
this.hero.setVariant("head", "head_helmet");

this.hero.play("idle", { loop: true });
```

スキンおよびパーツの API は、ランタイムキー、表示名、および `.spla` パッケージにエクスポートされた内部 ID を受け付けます。
照合は ID の完全一致、キー、名前の順に行われます：

```javascript
const changed = this.hero.setSkin(skinIdOrName);
const changed = this.hero.setVariant(partKeyOrName, variantKeyOrName);
const changed = this.hero.clearVariant(partKeyOrName);
this.hero.clearVariants();
```

- `setSkin()` は、スキンの ID または名前が存在する場合に `true` を返します。
- `setVariant()` は、パーツが解決でき、かつバリアントがそのパーツに属するバリアントとして解決できる場合に `true` を返します。
  `"default"`（大文字・小文字を区別しません）を渡すと、そのパーツの手動の上書きが解除されます。
- `clearVariant()` は、パーツが解決できた場合に `true` を返します。
- `clearVariants()` は、すべての手動のパーツ上書きを削除します。

SpriteLoop でパーツに表示される **Default** オプションは、通常はエクスポートされたバリアントではありません。
これは、そのパーツに手動のバリアント上書きがないことを意味します。1 つのパーツをこの状態にするには
`setVariant(part, 'default')` または `clearVariant()` を、すべてのパーツをこの状態に戻すには
`clearVariants()` を使用してください。

手動のパーツバリアントは、アクティブなスキンより優先されます。上書きを解除すると、アクティブなスキンで選択されているバリアントに戻ります。
スキンが上書きしていない場合は、パーツの基本画像に戻ります。スキンを切り替えても、手動のパーツ上書きは解除されません。

読み込んだパッケージで利用可能なスキンとアニメーションを調べるには、`getInfo()` を使用します：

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

## ランタイムのティント

`.spla` パッケージで設定されたティントの上に、キャラクター全体に対する RGB の乗数を適用します。
デフォルトは白です：

```javascript
this.hero.setTint(1, 0.45, 0.45);
this.hero.clearTint();
```

ティントの各チャンネルは `0..1` の範囲に制限されます。この乗数は、パッケージのフレームごとのティントデータと合成されたうえで、
Phaser のティントシステムに渡されます。

## パッケージの手動解析

ツールやプレビューを構築する際に、ローダーを使わずに `.spla` のバイト列を解析することもできます：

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

テクスチャの作成とキャッシュへの登録は、引き続きローダーが行います。手動での解析は、
インスペクター、検証、Phaser 以外のツールで便利です。

## `.spla` パッケージ形式

`.spla` ファイルは、SpriteLoop がエクスポートする ZIP アーカイブです：

```text
manifest.json
assets/
  part_001.png
  part_002.png
```

`manifest.json` の構造：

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

パーツは `mesh` を持つことができます（`vertices` はパーツ画像のピクセル単位の `x, y, u, v`、
および三角形の `indices` のフラットなリスト）。その場合、アニメーションのフレームには、変形後の `vertices`
（メッシュの頂点ごとの `{ x, y }`、パーツ画像のピクセル単位）と、`triangleOrder`（三角形の描画順序）が含まれます。
パーツの `x`、`y`、`rotation`、`scale`、`skew` は、引き続きその上に適用されます。

マニフェスト内の座標はキャンバス空間の値です。プラグインは、パーツのトランスフォームを適用する前に、
それらをパッケージのキャンバスの中心を原点とするローカルコンテナ空間に変換します。

## ビルド

リポジトリのルートで：

```bash
npm install
npm run build
```

出力：

```text
dist/spriteloop-phaser.js     # ESM
dist/spriteloop-phaser.cjs    # CommonJS
dist/index.d.ts               # TypeScript declarations
```

ウォッチモード：

```bash
npm run dev
```

型チェックのみ：

```bash
npm run typecheck
```

## ディレクトリ構成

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

## API の概要

| エクスポート                    | 説明                                                                 |
| ------------------------------- | -------------------------------------------------------------------- |
| `SplaPlugin`                    | Phaser のグローバルプラグイン。`this.load.spla()` を登録します       |
| `SplaObject`                    | 読み込んだパッケージを描画する `Container`                           |
| `SplaObject.partMeshes`         | メッシュ化されたパーツの、パーツ ID → `Mesh2D` の `Map`              |
| `SplaObject.getPartTransform()` | パーツの現在のトランスフォームを取得                                 |
| `SplaPlayer`                    | 単体で使える再生コントローラー                                       |
| `parseSplaBytes()`              | 生の `.spla` バイト列を解析                                          |
| `ensureSplaCache()`             | `game.cache.custom.spla` が存在することを保証                        |
| `SplaEvents` / `SPLA_EVENT`     | すべてのイベントを受け取るイベント名 `'spriteloop'`                  |
| `createMeshVertexArray()`       | パーツのメッシュデータから `Mesh2D` の頂点配列を作成                 |
| `buildMeshIndices()`            | `Mesh2D` のインデックス配列を作成（描画順序は任意）                  |
| `writeMeshVertices()`           | 変形後の頂点位置を頂点配列に書き込み                                 |

プラグイン登録後のローダー API：

```javascript
this.load.spla(key, url);
this.load.spla({ key: "hero", url: "hero.spla" });
```

## 現在の制限事項

SpriteLoop for Defold と比べて、この Phaser プラグインでは現在、次の機能を実装していません：

- パーツをまたいだテクスチャアトラスのパッキング（各 PNG がそれぞれ個別のテクスチャになります）
- Canvas レンダラーでのメッシュ描画（メッシュには WebGL と Phaser >= 4.2 が必要です）

これらの機能は、今後のリリースで追加される可能性があります。

## 関連プロジェクト

- [SpriteLoop app](https://github.com/Balkan-Ram-Games/spriteloop-app)

## ライセンス

MIT
