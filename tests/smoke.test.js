"use strict";

/*
 * Smoke tests for the play.xbox.com adaptation layer.
 *
 * The upstream Better xCloud core is a large minified bundle that patches
 * Xbox's own page code, so it cannot run meaningfully in Node. These tests
 * extract only the adaptation blocks added by this fork (preset, adapter and
 * Nuvem X UI) and run them against a small DOM shim. They verify our code,
 * not Microsoft's live stream: a signed-in browser test is still required
 * before claiming a release works end to end.
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const scriptPath = path.join(__dirname, "..", "better-xcloud-play.user.js");
const source = fs.readFileSync(scriptPath, "utf8");

// ---------- static checks ----------
assert.match(source, /@name\s+Better xCloud Play \(unofficial for play\.xbox\.com\)/);
assert.match(source, /@namespace\s+https:\/\/github\.com\/augustomux\/better-xcloud-play/);
assert.match(source, /@match\s+https:\/\/play\.xbox\.com\/\*/);
assert.match(source, /@exclude\s+https:\/\/play\.xbox\.com\/auth\/\*/);
assert.match(source, /@updateURL\s+https:\/\/raw\.githubusercontent\.com\/augustomux\/better-xcloud-play\/main\/better-xcloud-play\.user\.js/);
assert.doesNotMatch(source, /@namespace\s+https:\/\/github\.com\/redphx\/better-xcloud\s*$/m);
// Giant ">" chevron guard: site scroll arrows / grip handle hidden in game.
assert.match(source, /nuvemx-playing div\[class\*=ScrollArrows\]/);
assert.match(source, /#StreamHud svg,div\[class\*=ScrollArrows\] svg\{max-width:48px/);
// Vigor giant literal ">": select next-button pinned, chevron sweep present.
assert.match(source, /\.bx-select>button\{flex:0 0 34px!important/);
assert.match(source, /nuvemx-giant-chevron/);
assert.match(source, /\[class\*=Chevron i\]/);
// Scroll lock (Augusto's idea): page scroll disabled while game is open,
// restored on exit; wheel still maps to RB/LB via its own handler.
assert.match(source, /html\.nuvemx-scroll-lock,html\.nuvemx-scroll-lock body\{overflow:hidden!important;overscroll-behavior:none!important/);
assert.match(source, /html\.nuvemx-scroll-lock::-webkit-scrollbar/);
assert.match(source, /function applyScrollLock\(lock\)/);
assert.match(source, /applyScrollLock\(playing\)/);
assert.match(source, /scrollLockSaved = null/);
assert.match(source, /#nuvemx-panel,\.bx-settings-dialog,\.bx-dialog\{overscroll-behavior:contain\}/);
// Settings must open reliably: visible entry point, UI hosted
// inside the fullscreen element, core dialog above the stream.
// Augusto: floating button is the cloud icon only, name in tooltip.
assert.match(source, /cloudBtn\.innerHTML = CLOUD_SVG;/);
assert.doesNotMatch(source, /<span>Configurações<\/span>/);
assert.match(source, /cloudBtn\.title = "Configurações \(Alt\+B\)";/);
assert.match(source, /function ensureUiHost\(\)/);
assert.match(source, /function openSettingsPanel\(\)/);
assert.match(source, /function openCoreSettings\(\)/);
assert.match(source, /\.bx-navigation-dialog\{position:fixed!important;inset:0!important;z-index:2147483001!important/);
assert.doesNotMatch(source, /#nuvemx-menu\{display:none/);
assert.doesNotMatch(source, /transform:translateX\(56%\)/);
// Cloud auto-hides to the right edge, icon only (Augusto): peeking
// sliver by default, slides in on .awake (mouse at right edge/hover).
assert.match(source, /#nuvemx-cloud\{[^}]*top:72px;right:0;[^}]*transform:translateX\(32px\)/);
assert.match(source, /#nuvemx\.awake #nuvemx-cloud[^}]*transform:translateX\(-14px\)/);
assert.match(source, /function wakeCloud\(\)/);
assert.match(source, /function scheduleCloudHide\(delay\)/);
assert.match(source, /cloudBtn\.addEventListener\("mouseleave"/);

// ---------- tiny DOM ----------
class ClassList {
  constructor(el) { this.el = el; }
  add(...names) { names.forEach((n) => this.el._classes.add(n)); }
  remove(...names) { names.forEach((n) => this.el._classes.delete(n)); }
  contains(name) { return this.el._classes.has(name); }
  toggle(name, force) {
    const on = force === undefined ? !this.contains(name) : !!force;
    if (on) this.add(name); else this.remove(name);
    return on;
  }
}

function matchesPart(el, part) {
  let rest = part;
  const not = rest.match(/:not\(\.([A-Za-z0-9_-]+)\)/);
  if (not) {
    if (el._classes.has(not[1])) return false;
    rest = rest.replace(not[0], "");
  }
  const attr = rest.match(/\[([A-Za-z0-9_-]+)(?:=([^\]]+))?\]/);
  if (attr) {
    const value = el.getAttribute(attr[1]);
    if (value === null) return false;
    if (attr[2] !== undefined && value !== attr[2].replace(/^"|"$/g, "")) return false;
    rest = rest.replace(attr[0], "");
  }
  const id = rest.match(/#([A-Za-z0-9_-]+)/);
  if (id) {
    if (el.id !== id[1]) return false;
    rest = rest.replace(id[0], "");
  }
  const classes = [...rest.matchAll(/\.([A-Za-z0-9_-]+)/g)].map((m) => m[1]);
  if (!classes.every((c) => el._classes.has(c))) return false;
  rest = rest.replace(/\.[A-Za-z0-9_-]+/g, "");
  if (rest && rest !== "*" && el.tagName !== rest.toUpperCase()) return false;
  return true;
}

function queryAll(root, selector) {
  const parts = selector.trim().split(/\s+/);
  let current = [root];
  for (const part of parts) {
    const next = [];
    for (const base of current) {
      const walk = (node) => {
        for (const child of node.children) {
          if (matchesPart(child, part)) next.push(child);
          walk(child);
        }
      };
      walk(base);
    }
    current = next;
  }
  return current;
}

class StyleShim {
  constructor() { this._props = new Map(); }
  setProperty(name, value, priority) { this._props.set(name, { value: String(value), priority: priority || "" }); }
  getPropertyValue(name) { const p = this._props.get(name); return p ? p.value : ""; }
  getPropertyPriority(name) { const p = this._props.get(name); return p ? p.priority : ""; }
  removeProperty(name) { const old = this.getPropertyValue(name); this._props.delete(name); return old; }
}

class Element {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentElement = null;
    this._classes = new Set();
    this.classList = new ClassList(this);
    this.attributes = new Map();
    this.dataset = {};
    this.style = new StyleShim();
    this._text = "";
    this._listeners = new Map();
    this.id = "";
    this.type = "";
    this.value = "";
    this.checked = false;
    this.files = [];
    this._rect = { left: 0, top: 0, width: 100, height: 40 };
  }
  get className() { return [...this._classes].join(" "); }
  set className(value) { this._classes = new Set(String(value || "").split(/\s+/).filter(Boolean)); }
  get firstChild() { return this.children[0] || null; }
  get isConnected() {
    let node = this;
    while (node.parentElement) node = node.parentElement;
    return node.tagName === "HTML";
  }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(""); }
  set textContent(value) { this._text = String(value ?? ""); this.children = []; }
  set innerHTML(value) { this._html = String(value); this.children = []; this._text = ""; }
  get innerHTML() { return this._html || ""; }
  appendChild(child) {
    if (child.parentElement) child.parentElement.removeChild(child);
    child.parentElement = this;
    this.children.push(child);
    return child;
  }
  removeChild(child) {
    this.children = this.children.filter((c) => c !== child);
    child.parentElement = null;
    return child;
  }
  contains(node) {
    if (node === this) return true;
    return this.children.some((c) => c.contains(node));
  }
  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    if (name === "id") this.id = String(value);
    if (name === "class") this.className = value;
  }
  getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; }
  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }
  dispatchEvent(event) {
    event.target = event.target || this;
    for (const fn of this._listeners.get(event.type) || []) fn(event);
    return !event.defaultPrevented;
  }
  click() { this.dispatchEvent(makeEvent("click", { target: this })); }
  querySelector(selector) { return queryAll(this, selector)[0] || null; }
  querySelectorAll(selector) { return queryAll(this, selector); }
  getBoundingClientRect() { return this._rect; }
  requestPointerLock() { return Promise.resolve(); }
  requestFullscreen() { return Promise.resolve(); }
}

function makeEvent(type, props = {}) {
  return {
    type,
    target: null,
    defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.propagationStopped = true; },
    ...props,
  };
}

class EventTargetShim {
  constructor() { this._listeners = new Map(); }
  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }
  dispatchEvent(event) {
    for (const fn of this._listeners.get(event.type) || []) fn(event);
    return !event.defaultPrevented;
  }
}

function extractAdaptation() {
  const presetEnd = source.indexOf('\n"use strict";\nclass BxLogger');
  const adapterStart = source.indexOf("/* =====================================================================\n * Better xCloud — adaptador");
  assert.ok(presetEnd > 0 && adapterStart > presetEnd, "adaptation markers not found");
  return source.slice(source.indexOf("(function bxPlayMkbPreset()"), presetEnd) +
    "\n" + source.slice(adapterStart);
}

async function main() {
  const storage = new Map();
  const localStorage = {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
  };
  // Existing user choice must survive the first-run preset.
  localStorage.setItem("BetterXcloud", JSON.stringify({ "touchController.mode": "all" }));

  const documentElement = new Element("html");
  const head = new Element("head");
  const body = new Element("body");
  documentElement.appendChild(head);
  documentElement.appendChild(body);

  const settingsButton = new Element("button");
  settingsButton.className = "bx-header-settings-button";
  let settingsClicks = 0;
  settingsButton.addEventListener("click", () => { settingsClicks += 1; });
  body.appendChild(settingsButton);

  const videoWrap = new Element("div");
  const video = new Element("video");
  video.paused = false;
  video.videoWidth = 1280;
  video.videoHeight = 720;
  video._rect = { left: 0, top: 0, width: 1280, height: 720 };
  videoWrap.appendChild(video);
  body.appendChild(videoWrap);

  const documentTarget = new EventTargetShim();
  const document = {
    documentElement,
    head,
    body,
    readyState: "complete",
    pointerLockElement: null,
    fullscreenElement: null,
    activeElement: body,
    createElement: (tag) => new Element(tag),
    createTextNode: (text) => {
      const node = new Element("#text");
      node._text = String(text);
      return node;
    },
    getElementById: (id) => queryAll(documentElement, `#${id}`)[0] || null,
    querySelector: (sel) => queryAll(documentElement, sel)[0] || null,
    querySelectorAll: (sel) => queryAll(documentElement, sel),
    addEventListener: documentTarget.addEventListener.bind(documentTarget),
    dispatchEvent: documentTarget.dispatchEvent.bind(documentTarget),
    exitPointerLock() { document.pointerLockElement = null; },
    exitFullscreen() { document.fullscreenElement = null; },
  };

  const realPad = { id: "Xbox Wireless Controller", index: 0, connected: true, axes: [0, 0, 0, 0], buttons: [] };
  const prefs = { "mkb.enabled": true, "stream.video.resolution": "auto" };
  const setPrefCalls = [];
  const rafQueue = [];
  const timers = [];

  const context = {
    console,
    URL,
    Blob,
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout: () => {},
    setInterval: (fn, ms) => { timers.push({ fn, ms, interval: true }); return timers.length; },
    clearInterval: () => {},
    requestAnimationFrame: (fn) => { rafQueue.push(fn); return rafQueue.length; },
    performance: { now: () => 1000 },
    Event: class Event { constructor(type) { this.type = type; } },
    document,
    navigator: { getGamepads: () => [realPad, null, null, null], userAgent: "test" },
    location: {
      hostname: "play.xbox.com",
      pathname: "/products/fortnite/BT5P2X999VH2",
      href: "https://play.xbox.com/products/fortnite/BT5P2X999VH2",
      origin: "https://play.xbox.com",
    },
    localStorage,
    innerWidth: 1440,
    fetch: () => Promise.reject(new Error("network disabled in tests")),
    RTCPeerConnection: class RTCPeerConnection {},
    BxEventBus: { Script: { emit() {} }, Stream: { on() {} } },
    BX_EXPOSED: { inputChannel: { sendGamepadInput() {} } },
    STATES: { isPlaying: true },
    getGlobalPref: (key) => prefs[key],
    setGlobalPref: (key, value) => { prefs[key] = value; setPrefCalls.push([key, value]); },
  };
  context.window = context;
  context.self = context;
  const windowTarget = new EventTargetShim();
  context.addEventListener = windowTarget.addEventListener.bind(windowTarget);
  context.dispatchEvent = windowTarget.dispatchEvent.bind(windowTarget);

  vm.createContext(context);
  vm.runInContext(extractAdaptation(), context, { filename: "adaptation.js" });

  // Preset filled missing defaults but preserved the existing touch choice.
  const savedPrefs = JSON.parse(localStorage.getItem("BetterXcloud"));
  assert.equal(savedPrefs["mkb.enabled"], true);
  assert.equal(savedPrefs["touchController.mode"], "all");

  // UI mounted and diagnostics see the stream-like video without tokens.
  assert.ok(document.getElementById("nuvemx-cloud"), "cloud button missing");
  const report = context.__BX_PLAY_DIAGNOSTICS();
  assert.equal(report.adapter, "better-xcloud-play 6.7.13.28");
  assert.equal(report.virtualController.enabledInSettings, true);
  assert.equal(report.video.streamLike, true);
  assert.equal(report.settingsButtonPresent, true);
  assert.ok(!JSON.stringify(report).match(/token|authorization/i));

  // Virtual pad is player 1 only while emulation is enabled.
  assert.equal(context.navigator.getGamepads()[0].id, "Better xCloud Virtual Controller");
  assert.equal(context.navigator.getGamepads()[1].id, realPad.id);

  // Product route is /products/<slug>/<id>.
  assert.deepEqual(
    { id: context.__BX_PLAY_LAYOUT.currentGame().id, name: context.__BX_PLAY_LAYOUT.currentGame().name },
    { id: "BT5P2X999VH2", name: "fortnite" },
  );

  // Settings entry point is the cloud icon only (tooltip carries the
  // name) and opens the Vídeo tab reliably, even though the core
  // settings button exists but its dialog does not.
  assert.doesNotMatch(document.getElementById("nuvemx-cloud").innerHTML, /Configurações/);
  assert.match(document.getElementById("nuvemx-cloud").innerHTML, /<svg/);
  assert.equal(document.getElementById("nuvemx-cloud").title, "Configurações (Alt+B)");
  context.__BX_PLAY_LAYOUT.openSettingsPanel();
  assert.equal(document.getElementById("nuvemx-cloud").getAttribute("aria-expanded"), "true");
  const resSelect = document.querySelector(".nuvemx-select");
  assert.ok(resSelect, "resolution select missing on Vídeo tab");
  assert.equal(context.__BX_PLAY_LAYOUT.openCoreSettings(), false,
    "core settings claimed success without a visible dialog");
  // Alt+B (settingsKey) also lands on the Vídeo tab.
  context.__BX_PLAY_LAYOUT.togglePanel(false);
  document.dispatchEvent(makeEvent("keydown", { code: "KeyB", altKey: true, target: body }));
  assert.equal(document.getElementById("nuvemx-cloud").getAttribute("aria-expanded"), "true");
  assert.ok(document.querySelector(".nuvemx-select"), "Alt+B did not open Vídeo tab");
  // Fullscreen: UI root moves inside the fullscreen element and back.
  document.fullscreenElement = videoWrap;
  document.dispatchEvent(makeEvent("fullscreenchange", { target: document }));
  assert.equal(document.getElementById("nuvemx").parentElement, videoWrap,
    "UI root not hosted inside fullscreen element");
  document.fullscreenElement = null;
  document.dispatchEvent(makeEvent("fullscreenchange", { target: document }));
  assert.equal(document.getElementById("nuvemx").parentElement, body,
    "UI root not returned to body after fullscreen");
  context.__BX_PLAY_LAYOUT.togglePanel(false);

  // Cloud auto-hide: mouse at the right edge wakes it (.awake).
  const cloudRoot = document.getElementById("nuvemx");
  cloudRoot.classList.remove("awake");
  context.dispatchEvent(makeEvent("mousemove", { clientX: 1430, clientY: 100 }));
  assert.equal(cloudRoot.classList.contains("awake"), true,
    "mouse at right edge did not wake the cloud");

  // Panel opens; typing in its search box is not eaten by shortcut preview.
  context.__BX_PLAY_LAYOUT.openPanel();
  assert.equal(document.getElementById("nuvemx-cloud").getAttribute("aria-expanded"), "true");
  const search = document.querySelector(".nuvemx-search");
  // The search box lives on the shortcuts tab; switch through the public layout state.
  if (!search) {
    const tabs = document.querySelectorAll(".nuvemx-tabs button");
    tabs[1].click();
  }
  const searchBox = document.querySelector(".nuvemx-search");
  assert.ok(searchBox, "shortcut search missing");
  const typing = makeEvent("keydown", { code: "KeyR", target: searchBox });
  context.dispatchEvent(typing);
  assert.equal(typing.defaultPrevented, false, "search typing was blocked");

  // Escape cancels key capture instead of becoming a controller button.
  context.__BX_PLAY_LAYOUT.rebind("button", 0);
  context.dispatchEvent(makeEvent("keydown", { code: "Escape", target: body }));
  assert.deepEqual([...context.__BX_PLAY_LAYOUT.config.buttons[0]], ["Space", "KeyE"]);

  // Imported config is clamped and sanitized.
  context.__BX_PLAY_LAYOUT.applySavedConfig({
    sensitivity: 99,
    buttons: { 0: ["Space", "bad-code", "Space"] },
  });
  assert.equal(context.__BX_PLAY_LAYOUT.config.sensitivity, 0.1);
  assert.deepEqual([...context.__BX_PLAY_LAYOUT.config.buttons[0]], ["Space"]);
  context.__BX_PLAY_LAYOUT.applySavedConfig({
    sensitivity: 0.02,
    buttons: { 0: ["Space", "KeyE"], 1: ["KeyC", "Backspace", "Escape"] },
    autoQuality: true,
  });

  // Pointer-lock input: two keys bound to A do not cancel each other.
  document.pointerLockElement = video;
  document.dispatchEvent(makeEvent("pointerlockchange", { target: document }));

  // Scroll lock: page scroll disabled while in game (Augusto's idea),
  // wheel still works as controller input (asserted below).
  assert.equal(documentElement.classList.contains("nuvemx-scroll-lock"), true, "scroll lock class missing in game");
  assert.equal(documentElement.style.getPropertyValue("overflow"), "hidden");
  assert.equal(body.style.getPropertyValue("overflow"), "hidden");
  assert.equal(documentElement.style.getPropertyPriority("overflow"), "important");
  const key = (type, code) => document.dispatchEvent(makeEvent(type, { code, target: body }));
  key("keydown", "Space");
  key("keydown", "KeyE");
  key("keyup", "Space");
  assert.equal(context.navigator.getGamepads()[0].buttons[0].pressed, true, "A released too early");
  key("keyup", "KeyE");
  assert.equal(context.navigator.getGamepads()[0].buttons[0].pressed, false);

  // Diagonal movement is normalized.
  key("keydown", "KeyW");
  key("keydown", "KeyD");
  const axes = context.navigator.getGamepads()[0].axes;
  assert.ok(Math.abs(Math.hypot(axes[0], axes[1]) - 1) < 1e-9);
  key("keyup", "KeyW");
  key("keyup", "KeyD");

  // Mouse wheel acts as a controller button (default ScrollUp = RB,
  // ScrollDown = LB), like the upstream emulated MKB handler.
  assert.equal(context.__BX_PLAY_LAYOUT.keyToButton.ScrollUp, 5);
  assert.equal(context.__BX_PLAY_LAYOUT.keyToButton.ScrollDown, 4);
  document.dispatchEvent(makeEvent("wheel", { deltaY: -120, deltaX: 0, target: body }));
  assert.equal(context.navigator.getGamepads()[0].buttons[5].pressed, true, "wheel up did not press RB");
  timers.at(-1).fn(); // fire the wheel release timer
  assert.equal(context.navigator.getGamepads()[0].buttons[5].pressed, false, "wheel button stuck");
  document.dispatchEvent(makeEvent("wheel", { deltaY: 120, deltaX: 0, target: body }));
  assert.equal(context.navigator.getGamepads()[0].buttons[4].pressed, true, "wheel down did not press LB");
  timers.at(-1).fn();
  assert.equal(context.navigator.getGamepads()[0].buttons[4].pressed, false);

  // Native aim: 25px * 0.02 sensitivity = 0.5, without extra smoothing.
  document.dispatchEvent(makeEvent("mousemove", { movementX: 25, movementY: 0, target: body }));
  rafQueue.shift()(); rafQueue.length = 0;
  assert.ok(Math.abs(context.navigator.getGamepads()[0].axes[2] - 0.5) < 1e-9);

  // Auto quality writes the real global preference for the next session.
  context.__BX_PLAY_RTC.push({
    connectionState: "connected",
    getStats: () => Promise.resolve(new Map([
      ["pair", { type: "candidate-pair", state: "succeeded", currentRoundTripTime: 0.09 }],
    ])),
  });
  context.__BX_PLAY_LAYOUT.refreshPing();
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(setPrefCalls.at(-1), ["stream.video.resolution", "720p"]);

  // Leaving the game restores page scroll (no leftover lock on menus).
  document.pointerLockElement = null;
  video.paused = true;
  context.__BX_PLAY_LAYOUT.refreshPlayingState();
  assert.equal(documentElement.classList.contains("nuvemx-scroll-lock"), false, "scroll lock stuck after leaving game");
  assert.equal(documentElement.style.getPropertyValue("overflow"), "");
  assert.equal(body.style.getPropertyValue("overflow"), "");

  // Disabling emulation in settings returns the physical pad to player 1.
  prefs["mkb.enabled"] = false;
  assert.equal(context.navigator.getGamepads()[0].id, realPad.id);
  assert.equal(context.__BX_PLAY_DIAGNOSTICS().virtualController.enabledInSettings, false);

  console.log("smoke tests passed");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
