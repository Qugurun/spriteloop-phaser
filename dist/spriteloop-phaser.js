import M, { GameObjects as q, Plugins as J } from "phaser";
import { unzipSync as Q } from "fflate";
function V(n) {
  const t = n.cache.custom;
  return t.spla || n.cache.addCustom("spla"), t.spla;
}
const F = "spriteloop", yt = {
  EVENT: F
};
function d(n, t) {
  return typeof n == "number" && !Number.isNaN(n) ? n : t;
}
function I(n, t) {
  return n.localeCompare(t, void 0, { sensitivity: "accent" }) === 0;
}
function Z(n, t) {
  if (!n || !t)
    return -1;
  const e = n.animations.findIndex((s) => s.id === t);
  return e >= 0 ? e : n.animations.findIndex((s) => I(s.name, t));
}
function Y(n, t) {
  if (!n || !t)
    return -1;
  const e = n.skins.findIndex((s) => s.id === t);
  return e >= 0 ? e : n.skins.findIndex((s) => I(s.name, t));
}
function y(n, t) {
  if (!n || !t)
    return -1;
  const e = n.parts.findIndex((i) => i.id === t);
  if (e >= 0)
    return e;
  const s = n.parts.findIndex((i) => i.key === t);
  return s >= 0 ? s : n.parts.findIndex((i) => I(i.name, t));
}
function T(n, t, e) {
  if (!n || t < 0 || !e || I(e, "default"))
    return -1;
  const s = n.parts[t];
  if (!s)
    return -1;
  const i = n.variants.findIndex(
    (a) => a.id === e && a.partId === s.id
  );
  if (i >= 0)
    return i;
  const r = n.variants.findIndex(
    (a) => a.key === e && a.partId === s.id
  );
  return r >= 0 ? r : n.variants.findIndex(
    (a) => I(a.name, e) && a.partId === s.id
  );
}
function K(n) {
  const t = n.tint;
  return {
    x: d(n.x, 0),
    y: d(n.y, 0),
    rotation: d(n.rotation, 0),
    skewX: d(n.skewX, 0),
    skewY: d(n.skewY, 0),
    scaleX: d(n.scaleX, 1),
    scaleY: d(n.scaleY, 1),
    opacity: d(n.opacity, 1),
    zOffset: d(n.zOffset, 0),
    tint: Array.isArray(t) && t.length === 3 ? t.map((e) => Math.max(0, Math.min(1, Number(e)))) : [1, 1, 1]
  };
}
function D(n) {
  if (typeof n != "object" || n === null)
    return;
  const t = n, e = Array.isArray(t.vertices) ? t.vertices : [], s = Array.isArray(t.indices) ? t.indices : [], i = e.map((o) => ({
    x: d(o == null ? void 0 : o.x, 0),
    y: d(o == null ? void 0 : o.y, 0),
    u: d(o == null ? void 0 : o.u, 0),
    v: d(o == null ? void 0 : o.v, 0)
  })), r = s.map((o) => Number(o));
  return i.length >= 3 && r.length >= 3 && r.length % 3 === 0 && r.every((o) => Number.isInteger(o) && o >= 0 && o < i.length) ? { vertices: i, indices: r } : void 0;
}
function P(n, t, e) {
  if (!t)
    return {};
  const s = {}, i = n.vertices;
  if (Array.isArray(i) && i.length === t.vertices.length) {
    const o = new Float32Array(i.length * 2);
    for (let l = 0; l < i.length; l++) {
      const h = i[l];
      o[l * 2] = d(h == null ? void 0 : h.x, t.vertices[l].x), o[l * 2 + 1] = d(h == null ? void 0 : h.y, t.vertices[l].y);
    }
    s.vertices = o;
  }
  const r = t.indices.length / 3 | 0, a = n.triangleOrder;
  if (Array.isArray(a) && a.length === r) {
    const o = a.map((p) => Number(p));
    if (new Set(o).size === r && o.every((p) => Number.isInteger(p) && p >= 0 && p < r)) {
      const p = o.join(",");
      let c = e.get(p);
      c || (c = o, e.set(p, c)), s.triangleOrder = c;
    }
  }
  return s;
}
function tt(n) {
  if (n.format !== "spla" || n.version !== 1)
    throw new Error("Unsupported SpriteLoop package manifest");
  const t = n.canvas, e = d(t == null ? void 0 : t.width, 0), s = d(t == null ? void 0 : t.height, 0);
  if (e <= 0 || s <= 0)
    throw new Error("SpriteLoop package canvas size is invalid");
  const i = (n.parts || []).map((c) => {
    var f, u;
    return {
      id: String(c.id),
      key: String(c.key || c.id),
      name: String(c.name || c.key || c.id),
      asset: c.asset ? String(c.asset) : void 0,
      transformOnly: c.kind === "empty" || c.transformOnly === !0,
      width: d(c.width, 0),
      height: d(c.height, 0),
      pivot: {
        x: d((f = c.pivot) == null ? void 0 : f.x, d(c.width, 0) * 0.5),
        y: d((u = c.pivot) == null ? void 0 : u.y, d(c.height, 0) * 0.5)
      },
      drawOrder: d(c.drawOrder, 0),
      visible: c.visible !== !1,
      mesh: D(c.mesh)
    };
  }), r = new Map(i.map((c) => [c.id, c.mesh])), a = /* @__PURE__ */ new Map(), o = (n.variants || []).map((c) => ({
    id: String(c.id),
    key: String(c.key || c.id),
    name: String(c.name || c.key || c.id),
    partId: String(c.part),
    asset: c.asset ? String(c.asset) : void 0,
    width: d(c.width, 0),
    height: d(c.height, 0),
    offsetX: d(c.offsetX, 0),
    offsetY: d(c.offsetY, 0),
    rotationDegrees: d(c.rotation, 0),
    zOffset: d(c.zOffset, 0)
  })), l = (n.skins || []).map((c) => ({
    id: String(c.id),
    name: String(c.name || c.id),
    parts: et(c.parts)
  })), h = (n.states || []).map((c) => ({
    id: String(c.id),
    key: String(c.key || c.id),
    name: String(c.name || c.key || c.id),
    partId: String(c.part)
  })), p = (n.animations || []).map((c) => ({
    id: String(c.id),
    name: String(c.name || c.id),
    fps: d(c.fps, 24),
    loop: c.loop !== !1,
    frames: (c.frames || []).map((f) => ({
      index: d(f.index, 0),
      sourceFrame: d(f.sourceFrame, d(f.index, 0)),
      parts: (f.parts || []).map((u) => ({
        partId: String(u.part),
        stateIndex: R(h, u.state ?? u.stateIndex),
        nextStateIndex: R(h, u.nextState ?? u.nextStateIndex),
        hasNextState: u.hasNextState === !0 || u.nextState !== void 0 || u.nextStateIndex !== void 0,
        stateMix: B(d(u.stateMix, 0)),
        ...K(u),
        ...P(u, r.get(String(u.part)), a)
      })),
      events: (f.events || []).map((u) => ({
        name: String(u.name || u.eventName || ""),
        data: String(u.data || "")
      }))
    }))
  }));
  return {
    name: String(n.name || "spla"),
    canvasWidth: e,
    canvasHeight: s,
    parts: i,
    variants: o,
    skins: l,
    states: h,
    animations: p
  };
}
function C(n, t, e, s) {
  return {
    x: n - e * 0.5,
    y: t - s * 0.5
  };
}
function It(n, t) {
  if (!n || !t)
    return -1;
  const e = n.states.findIndex((i) => i.id === t);
  if (e >= 0)
    return e;
  const s = n.states.findIndex((i) => i.key === t);
  return s >= 0 ? s : n.states.findIndex((i) => I(i.name, t));
}
function R(n, t) {
  if (typeof t == "number" && t >= 0)
    return t < n.length ? t : -1;
  if (typeof t == "string" && t.length > 0) {
    const e = n.findIndex((i) => i.id === t);
    if (e >= 0)
      return e;
    const s = n.findIndex((i) => i.key === t);
    return s >= 0 ? s : n.findIndex((i) => I(i.name, t));
  }
  return -1;
}
function et(n) {
  const t = {};
  for (const [e, s] of Object.entries(n || {})) {
    if (typeof s != "object" || s === null)
      continue;
    const i = s, r = i.states, a = {};
    for (const [o, l] of Object.entries(r || {}))
      l != null && (a[o] = String(l));
    t[e] = {
      variant: i.variant ? String(i.variant) : void 0,
      visible: i.visible === !1 ? !1 : i.visible === !0 ? !0 : void 0,
      states: Object.keys(a).length > 0 ? a : void 0
    };
  }
  return t;
}
function B(n) {
  return Math.max(0, Math.min(1, n));
}
function k(n, t) {
  const e = t || n, s = n.width, i = n.height, r = d(e.width, s), a = d(e.height, i), o = n.pivot.x, l = n.pivot.y;
  return {
    asset: e.asset,
    width: r,
    height: a,
    pivotX: t ? o + (r - s) * 0.5 - t.offsetX : o,
    pivotY: t ? l + (a - i) * 0.5 - t.offsetY : l,
    rotationDegrees: t ? t.rotationDegrees : 0,
    zOffset: t ? t.zOffset : 0
  };
}
function st(n, t) {
  return !n || !n.parts ? null : n.parts[t] || n.parts[t.replace(/-/g, "_")] || null;
}
function z(n, t, e, s, i, r) {
  var h, p, c;
  const a = i >= 0 ? n.skins[i] : null, o = st(a, t.id);
  if (!((o == null ? void 0 : o.visible) ?? t.visible))
    return null;
  const l = r.get(t.id);
  if (l !== void 0) {
    if (l < 0)
      return k(t, null);
    const f = n.variants[l];
    return k(t, f);
  }
  if (s >= 0) {
    const f = n.states[s];
    if (f && f.partId === t.id) {
      const u = ((h = o == null ? void 0 : o.states) == null ? void 0 : h[f.id]) ?? ((p = o == null ? void 0 : o.states) == null ? void 0 : p[f.key]) ?? ((c = o == null ? void 0 : o.states) == null ? void 0 : c[f.name]);
      if (u) {
        const g = T(n, e, u);
        if (g >= 0)
          return k(t, n.variants[g]);
      }
    }
  }
  if (o != null && o.variant) {
    const f = T(n, e, o.variant);
    if (f >= 0)
      return k(t, n.variants[f]);
  }
  return k(t, null);
}
function nt(n, t, e, s, i) {
  const r = y(n, t), a = r >= 0 ? n.parts[r] : null;
  if (!a || a.transformOnly)
    return { current: null, next: null, mix: 0 };
  const o = z(
    n,
    a,
    r,
    (e == null ? void 0 : e.stateIndex) ?? -1,
    s,
    i
  );
  if (!e || !e.hasNextState || e.nextStateIndex < 0 || e.stateMix <= 0)
    return { current: o, next: null, mix: 0 };
  const l = z(
    n,
    a,
    r,
    e.nextStateIndex,
    s,
    i
  );
  return !o && l ? { current: l, next: null, mix: 0 } : l ? {
    current: o,
    next: l,
    mix: B(e.stateMix)
  } : { current: o, next: null, mix: 0 };
}
function it(n, t = "") {
  const e = n instanceof Uint8Array ? n : new Uint8Array(n), s = Q(e), i = s["manifest.json"];
  if (!i)
    throw new Error(`SpriteLoop package '${t}' is missing manifest.json`);
  const r = JSON.parse(new TextDecoder().decode(i)), a = tt(r), o = {};
  for (const [l, h] of Object.entries(s))
    l.endsWith("/") || l === "manifest.json" || (o[l] = h);
  for (const l of a.parts)
    if (l.asset && !o[l.asset])
      throw new Error(`SpriteLoop package '${t}' is missing asset '${l.asset}'`);
  for (const l of a.variants)
    if (l.asset && !o[l.asset])
      throw new Error(`SpriteLoop package '${t}' is missing asset '${l.asset}'`);
  return {
    path: t,
    byteCount: e.byteLength,
    ...a,
    assets: o
  };
}
function A(n, t) {
  return `${n}!${t}`;
}
class rt extends M.Loader.File {
  constructor(t, e, s, i) {
    if (typeof e == "object") {
      const r = e;
      e = r.key, s = r.url, i = r.xhrSettings;
    }
    super(t, {
      type: "spla",
      cache: !1,
      extension: "spla",
      responseType: "arraybuffer",
      key: e,
      url: s,
      xhrSettings: i
    });
  }
  onProcess() {
    this.state = M.Loader.FILE_PROCESSING;
    try {
      const t = new Uint8Array(this.xhrLoader.response), e = it(t, String(this.url || this.key)), s = this.loader.scene.game, i = V(s), r = this.loader.scene.textures, a = Object.entries(e.assets);
      if (a.length === 0) {
        i.add(this.key, {
          ...e,
          assets: []
        }), this.data = i.get(this.key), this.onProcessComplete();
        return;
      }
      let o = a.length, l = !1;
      const h = () => {
        i.add(this.key, {
          ...e,
          assets: Object.keys(e.assets)
        }), this.data = i.get(this.key), this.onProcessComplete();
      }, p = (c) => {
        l || (l = !0, console.error(c), this.onProcessError());
      };
      for (const [c, f] of a) {
        const u = A(this.key, c), g = new Blob([Uint8Array.from(f)], { type: "image/png" }), x = URL.createObjectURL(g), m = new Image();
        m.onload = () => {
          URL.revokeObjectURL(x), !l && (r.exists(u) && r.remove(u), r.addImage(u, m), o -= 1, o === 0 && h());
        }, m.onerror = () => {
          URL.revokeObjectURL(x), p(new Error(`Failed to decode SpriteLoop texture '${c}'`));
        }, m.src = x;
      }
    } catch (t) {
      console.error(t), this.onProcessError();
    }
  }
}
function ot(n, t, e) {
  if (Array.isArray(t)) {
    this.multiFile(this.spla, n, t, e);
    return;
  }
  this.addFile(new rt(this, n, t, e));
}
const { TransformMatrix: j } = q.Components, O = Symbol("spriteloopSkewEnabled");
function W(n, t = 0, e = 0) {
  const s = n;
  if (s[O])
    return s.skew.x = t, s.skew.y = e, s;
  s[O] = !0, s.skew = { x: t, y: e };
  const i = new j(), r = new j(), a = (h) => {
    const p = Math.tan(s.skew.x), c = Math.tan(s.skew.y);
    return i.setTransform(
      1,
      c,
      p,
      1,
      -p * s.y,
      -c * s.x
    ), h ? (r.copyFrom(h), r.multiply(i), r) : i;
  };
  n.addRenderStep((h, p, c, f, u, g, x) => {
    p.renderWebGLStep(
      h,
      p,
      c,
      a(f),
      (u ?? 0) + 1,
      g,
      x
    );
  }, 0);
  const o = n, l = o.renderCanvas.bind(o);
  return o.renderCanvas = function(...h) {
    return h[3] = a(h[3]), l(...h);
  }, s;
}
function at(n) {
  return !!n[O];
}
const S = Math.PI / 180, E = 4, N = 4;
function ct(n) {
  return n.indices.length / 3 | 0;
}
function lt(n) {
  const t = new Array(n.vertices.length * E).fill(0);
  for (let e = 0; e < n.vertices.length; e++)
    t[e * E + 2] = n.vertices[e].u, t[e * E + 3] = n.vertices[e].v;
  return t;
}
function U(n, t) {
  const e = ct(n), s = t && t.length === e ? t : null, i = new Array(e * N);
  for (let r = 0; r < e; r++) {
    const o = (s ? s[r] : r) * 3, l = r * N;
    i[l] = n.indices[o], i[l + 1] = n.indices[o + 1], i[l + 2] = n.indices[o + 2], i[l + 3] = 0;
  }
  return i;
}
function ht(n, t, e, s, i, r = 0) {
  const a = t.mesh, o = e.vertices, l = (e.rotation + r) * S, h = Math.cos(l), p = Math.sin(l), c = Math.tan(e.skewX * S), f = Math.tan(e.skewY * S), u = o !== void 0 && o.length === a.vertices.length * 2;
  for (let g = 0; g < a.vertices.length; g++) {
    const x = (u ? o[g * 2] : a.vertices[g].x) - t.pivot.x, m = (u ? o[g * 2 + 1] : a.vertices[g].y) - t.pivot.y, b = x * e.scaleX, X = m * e.scaleY, L = b * h - X * p, _ = b * p + X * h;
    n[g * E] = s + L + c * _, n[g * E + 1] = i + _ + f * L;
  }
}
const v = Math.PI / 180;
function dt(n, t, e, s = {}) {
  if (!t)
    return null;
  const i = y(n, e), r = i >= 0 ? n.parts[i] : null;
  if (!r || t.partId !== r.id)
    return null;
  const a = s.origin === "center", o = C(
    t.x,
    t.y,
    n.canvasWidth,
    n.canvasHeight
  ), l = {
    position: {
      x: o.x,
      y: -o.y
    },
    rotation: -t.rotation,
    scale: {
      x: t.scaleX,
      y: t.scaleY
    },
    skew: {
      x: -t.skewX,
      y: -t.skewY
    },
    opacity: t.opacity
  };
  if (a && !r.transformOnly) {
    const h = (r.width * 0.5 - r.pivot.x) * t.scaleX, p = (r.pivot.y - r.height * 0.5) * t.scaleY, c = Math.tan(-t.skewX * v), f = Math.tan(-t.skewY * v), u = h + c * p, g = f * h + p, x = -t.rotation * v, m = Math.cos(x), b = Math.sin(x);
    l.position.x += u * m - g * b, l.position.y += u * b + g * m;
  }
  return l;
}
function ut(n, t, e) {
  const s = y(n, e), i = s >= 0 ? n.parts[s] : null;
  return i && t.find((r) => r.partId === i.id) || null;
}
function $(n, t, e, s, i, r) {
  const a = C(
    t.x,
    t.y,
    i.canvasWidth,
    i.canvasHeight
  );
  n.setVisible(!0), n.setOrigin(s.pivotX / s.width, s.pivotY / s.height), n.setPosition(a.x, a.y), n.setRotation((t.rotation + s.rotationDegrees) * v), n.setScale(t.scaleX, t.scaleY), at(n) && (n.skew.x = t.skewX * v, n.skew.y = t.skewY * v);
  const o = G(t, r);
  n.setAlpha(t.opacity), o === 16777215 ? n.clearTint() : n.setTint(o);
}
function G(n, t) {
  const [e, s, i] = n.tint;
  return pt(e * t.r, s * t.g, i * t.b);
}
function pt(n, t, e) {
  const s = (o) => Math.max(0, Math.min(1, o)), i = Math.floor(s(n) * 255), r = Math.floor(s(t) * 255), a = Math.floor(s(e) * 255);
  return i << 16 | r << 8 | a;
}
const H = 256;
class ft {
  constructor(t, e = H) {
    this.pendingEvents = [], this.droppedEventCount = 0, this.playbackRate = 1, this.playing = !1, this.playbackEventsEnabled = !0, this.loopOverride = null, this.elapsedSeconds = 0, this.currentAnimationIndex = -1, this.currentFrameIndex = 0, this.emitter = null, this.package = t, this.maxPendingEvents = e > 0 ? e : H;
  }
  get currentAnimation() {
    return this.currentAnimationIndex >= 0 ? this.package.animations[this.currentAnimationIndex] : null;
  }
  get currentFrame() {
    const t = this.currentAnimation;
    if (!t || t.frames.length === 0)
      return null;
    const e = Math.max(0, Math.min(this.currentFrameIndex, t.frames.length - 1));
    return t.frames[e];
  }
  get effectiveLoop() {
    const t = this.currentAnimation;
    return t ? this.loopOverride !== null ? this.loopOverride : t.loop : !1;
  }
  play(t, e = {}) {
    const s = Z(this.package, t);
    if (s < 0)
      return !1;
    const i = e.emitEvents !== !1;
    return this.currentAnimationIndex = s, this.elapsedSeconds = 0, this.currentFrameIndex = 0, this.playing = !0, this.playbackEventsEnabled = i, this.loopOverride = typeof e.loop == "boolean" ? e.loop : null, i && this.queueFrameEvents(this.currentAnimation, 0), !0;
  }
  stop() {
    this.playing = !1;
  }
  update(t) {
    const e = this.currentAnimation;
    if (!this.playing || !e || e.frames.length === 0 || e.fps <= 0)
      return;
    const s = this.rawFrameIndexForTime(e);
    this.elapsedSeconds += t * this.playbackRate;
    const i = this.rawFrameIndexForTime(e);
    this.playbackEventsEnabled && this.queueCrossedEvents(e, s, i), this.currentFrameIndex = this.frameIndexForTime(e);
  }
  setTime(t, e = {}) {
    const s = this.currentAnimation;
    if (!s || s.frames.length === 0)
      return;
    const i = e.emitEvents !== !1;
    this.elapsedSeconds = Math.max(0, t);
    const r = this.frameIndexForTime(s);
    i && this.playbackEventsEnabled && this.queueFrameEvents(s, r), this.currentFrameIndex = r;
  }
  setFrame(t, e = {}) {
    const s = this.currentAnimation;
    if (!s || s.frames.length === 0)
      return;
    const i = e.emitEvents !== !1, r = Math.max(0, Math.min(t, s.frames.length - 1));
    this.elapsedSeconds = r / s.fps, this.currentFrameIndex = r, i && this.playbackEventsEnabled && this.queueFrameEvents(s, r);
  }
  consumeEvents() {
    const t = this.pendingEvents.slice();
    return this.pendingEvents.length = 0, t;
  }
  rawFrameIndexForTime(t = this.currentAnimation) {
    return !t || t.frames.length === 0 || t.fps <= 0 ? 0 : Math.floor(this.elapsedSeconds * t.fps);
  }
  frameIndexForTime(t = this.currentAnimation) {
    if (!t || t.frames.length === 0)
      return 0;
    const e = this.rawFrameIndexForTime(t);
    if (this.effectiveLoop) {
      const s = t.frames.length;
      return (e % s + s) % s;
    }
    return Math.max(0, Math.min(e, t.frames.length - 1));
  }
  queueCrossedEvents(t, e, s) {
    if (!t || t.frames.length === 0)
      return;
    if (this.effectiveLoop) {
      const a = t.frames.length;
      if (s >= e)
        for (let o = e + 1; o <= s; o++)
          this.queueFrameEvents(t, (o % a + a) % a);
      else
        for (let o = e + 1; o < e + a; o++)
          this.queueFrameEvents(t, (o % a + a) % a);
      return;
    }
    const i = t.frames.length - 1, r = Math.min(s, i);
    for (let a = e + 1; a <= r; a++)
      this.queueFrameEvents(t, a);
  }
  queueFrameEvents(t, e) {
    const s = t.frames[e];
    if (s)
      for (const i of s.events)
        this.queueEvent({
          animationId: t.id,
          animationName: t.name,
          frameIndex: s.index,
          sourceFrame: s.sourceFrame,
          name: i.name,
          eventName: i.name,
          data: i.data
        });
  }
  queueEvent(t) {
    this.pendingEvents.length >= this.maxPendingEvents && (this.pendingEvents.shift(), this.droppedEventCount += 1), this.pendingEvents.push(t), this.emitPlaybackEvent(t);
  }
  emitPlaybackEvent(t) {
    if (!this.emitter)
      return;
    const e = t.eventName || t.name;
    this.emitter.emit(e, t), e !== F && this.emitter.emit(F, t);
  }
}
class vt extends q.Container {
  constructor(t, e, s, i, r = {}) {
    super(t, e, s), this.variantOverrides = /* @__PURE__ */ new Map(), this.tint = { r: 1, g: 1, b: 1 }, this.partImages = /* @__PURE__ */ new Map(), this.partMixImages = /* @__PURE__ */ new Map(), this.partMeshes = /* @__PURE__ */ new Map(), this.playbackRate = 1, this.meshVertexData = /* @__PURE__ */ new Map(), this.meshIndexOrder = /* @__PURE__ */ new Map(), this.splaKey = i;
    const a = V(t.game).get(i);
    if (!a)
      throw new Error(`SpriteLoop package '${i}' is not loaded`);
    this.package = a, this.player = new ft(this.package, r.maxPendingEvents), this.player.emitter = this, this.skinIndex = Y(this.package, r.skin || "default"), t.add.existing(this), this.setSize(this.package.canvasWidth, this.package.canvasHeight), this.createPartImages(), this.applyFrame(), r.autoplay !== !1 && this.package.animations.length > 0 && this.play(r.animation || this.package.animations[0].id, {
      loop: r.loop,
      emitEvents: r.emitEvents
    });
  }
  createPartImages() {
    for (const t of this.package.parts) {
      if (t.transformOnly)
        continue;
      const e = W(this.scene.add.image(0, 0, "__WHITE"));
      e.setName(`${t.id}__primary`), e.setVisible(!1), this.add(e), this.partImages.set(t.id, e);
      const s = W(this.scene.add.image(0, 0, "__WHITE"));
      if (s.setName(`${t.id}__mix`), s.setVisible(!1), this.add(s), this.partMixImages.set(t.id, s), t.mesh) {
        const i = this.createPartMesh(t);
        i && (this.add(i), this.partMeshes.set(t.id, i));
      }
    }
  }
  /**
   * Meshes need Phaser's Mesh2D (added in Phaser 4.2.0), which is WebGL-only.
   * Without it, mesh parts fall back to their plain (undeformed) image.
   */
  createPartMesh(t) {
    var a;
    const e = this.scene.add.mesh2d;
    if (typeof e != "function" || ((a = this.scene.sys.game.renderer) == null ? void 0 : a.type) !== M.WEBGL)
      return null;
    const s = lt(t.mesh), i = U(t.mesh), r = e.call(this.scene.add, 0, 0, "__WHITE", s, i);
    return r.setName(`${t.id}__mesh`), r.setOrigin(0, 0), r.setVisible(!1), r.renderAsTriangles = !0, r.flipV = !0, this.meshVertexData.set(t.id, s), this.meshIndexOrder.set(t.id, void 0), r;
  }
  play(t, e = {}) {
    return this.player.play(t, e);
  }
  stop() {
    this.player.stop();
  }
  setSkin(t) {
    const e = Y(this.package, t);
    return e < 0 ? !1 : (this.skinIndex = e, this.applyFrame(), !0);
  }
  setVariant(t, e) {
    const s = y(this.package, t);
    if (s < 0)
      return !1;
    const i = this.package.parts[s];
    if (gt(e))
      return this.variantOverrides.set(i.id, -1), this.applyFrame(), !0;
    const r = T(this.package, s, e);
    return r < 0 ? !1 : (this.variantOverrides.set(i.id, r), this.applyFrame(), !0);
  }
  clearVariant(t) {
    const e = y(this.package, t);
    return e < 0 ? !1 : (this.variantOverrides.delete(this.package.parts[e].id), this.applyFrame(), !0);
  }
  clearVariants() {
    this.variantOverrides.clear(), this.applyFrame();
  }
  setTint(t, e, s) {
    this.tint = {
      r: w(t),
      g: w(e),
      b: w(s)
    }, this.applyFrame();
  }
  clearTint() {
    this.tint = { r: 1, g: 1, b: 1 }, this.applyFrame();
  }
  consumeEvents() {
    return this.player.consumeEvents();
  }
  getPartTransform(t, e = {}) {
    const s = this.player.currentFrame;
    if (!s)
      return null;
    const i = ut(this.package, s.parts, t);
    return i ? dt(this.package, i, t, e) : null;
  }
  preUpdate(t, e) {
    this.player.playing && (this.player.update(e / 1e3), this.applyFrame());
  }
  applyResolvedTexture(t, e) {
    if (!(e != null && e.asset))
      return t.setVisible(!1), !1;
    const s = A(this.splaKey, e.asset);
    return this.scene.textures.exists(s) ? (t.setTexture(s), !0) : (t.setVisible(!1), !1);
  }
  applyFrame() {
    const t = this.player.currentFrame;
    if (!t)
      return;
    const e = t.parts.slice().sort((s, i) => {
      const r = this.package.parts[y(this.package, s.partId)], a = this.package.parts[y(this.package, i.partId)], o = ((r == null ? void 0 : r.drawOrder) || 0) + s.zOffset, l = ((a == null ? void 0 : a.drawOrder) || 0) + i.zOffset;
      return o - l;
    });
    for (const s of e) {
      const i = this.partImages.get(s.partId), r = this.partMixImages.get(s.partId), a = y(this.package, s.partId), o = a >= 0 ? this.package.parts[a] : null, l = nt(
        this.package,
        s.partId,
        s,
        this.skinIndex,
        this.variantOverrides
      ), h = this.partMeshes.get(s.partId);
      if (!i || !r || !o) {
        i == null || i.setVisible(!1), r == null || r.setVisible(!1), h == null || h.setVisible(!1);
        continue;
      }
      if (!l.current) {
        i.setVisible(!1), r.setVisible(!1), h == null || h.setVisible(!1);
        continue;
      }
      if (h && l.next === null && l.current.asset === o.asset && this.applyMesh(h, s, o, l.current.asset)) {
        i.setVisible(!1), r.setVisible(!1);
        continue;
      }
      h == null || h.setVisible(!1);
      const p = l.next !== null && l.mix > 0 && l.mix < 1;
      if (!this.applyResolvedTexture(i, l.current)) {
        r.setVisible(!1);
        continue;
      }
      $(i, s, o, l.current, this.package, this.tint), i.setAlpha(s.opacity * (p ? 1 - l.mix : 1)), p && l.next && this.applyResolvedTexture(r, l.next) ? ($(r, s, o, l.next, this.package, this.tint), r.setAlpha(s.opacity * l.mix)) : r.setVisible(!1);
    }
    for (const s of e) {
      const i = this.partMixImages.get(s.partId), r = this.partImages.get(s.partId), a = this.partMeshes.get(s.partId);
      a != null && a.visible && this.bringToTop(a), i != null && i.visible && this.bringToTop(i), r != null && r.visible && this.bringToTop(r);
    }
  }
  applyMesh(t, e, s, i) {
    var h;
    const r = this.meshVertexData.get(s.id);
    if (!i || !r || !s.mesh)
      return !1;
    const a = A(this.splaKey, i);
    if (!this.scene.textures.exists(a))
      return !1;
    ((h = t.texture) == null ? void 0 : h.key) !== a && t.setTexture(a), this.meshIndexOrder.get(s.id) !== e.triangleOrder && (t.indices = U(s.mesh, e.triangleOrder), this.meshIndexOrder.set(s.id, e.triangleOrder));
    const o = C(
      e.x,
      e.y,
      this.package.canvasWidth,
      this.package.canvasHeight
    );
    ht(r, s, e, o.x, o.y), t.vertices = r, t.setVisible(!0), t.setAlpha(e.opacity);
    const l = G(e, this.tint);
    return l === 16777215 ? t.clearTint() : t.setTint(l), !0;
  }
  getInfo() {
    var t;
    return {
      path: this.package.path,
      byteCount: this.package.byteCount,
      name: this.package.name,
      canvasWidth: this.package.canvasWidth,
      canvasHeight: this.package.canvasHeight,
      skinIndex: this.skinIndex,
      playing: this.player.playing,
      animationId: ((t = this.player.currentAnimation) == null ? void 0 : t.id) || null,
      frameIndex: this.player.currentFrameIndex,
      pendingEventCount: this.player.pendingEvents.length,
      droppedEventCount: this.player.droppedEventCount,
      animations: this.package.animations.map((e) => ({
        id: e.id,
        name: e.name,
        frameCount: e.frames.length,
        fps: e.fps,
        loop: e.loop
      })),
      skins: this.package.skins.map((e) => ({
        id: e.id,
        name: e.name
      }))
    };
  }
}
function gt(n) {
  return n.localeCompare("default", void 0, { sensitivity: "accent" }) === 0;
}
function w(n) {
  return Math.max(0, Math.min(1, n));
}
class bt extends J.BasePlugin {
  constructor(t) {
    super(t), t.registerFileType("spla", ot);
  }
  boot() {
    V(this.game);
  }
}
export {
  F as SPLA_EVENT,
  yt as SplaEvents,
  vt as SplaObject,
  ft as SplaPlayer,
  bt as SplaPlugin,
  U as buildMeshIndices,
  C as canvasToLocal,
  lt as createMeshVertexArray,
  A as createSplaCacheKey,
  bt as default,
  W as enableSkew,
  V as ensureSplaCache,
  Z as findAnimationIndex,
  ut as findFramePartForPart,
  y as findPartIndex,
  Y as findSkinIndex,
  It as findStateIndex,
  T as findVariantIndex,
  dt as getPartTransform,
  at as isSkewEnabled,
  it as parseSplaBytes,
  it as parseSplaPackageBytes,
  nt as resolvePartFrameRender,
  k as resolvePartImage,
  st as resolveSkinPartOverride,
  ht as writeMeshVertices
};
//# sourceMappingURL=spriteloop-phaser.js.map
