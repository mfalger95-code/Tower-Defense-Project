/* Headless smoke test: stubs the DOM/canvas, loads the real game files,
   and drives real clicks + frames through the engine. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

/* ---------------- fake 2D context ---------------- */
function fake2d() {
  return new Proxy({}, {
    get(t, p) {
      if (!(p in t)) t[p] = (...a) => undefined;
      return t[p];
    },
    set(t, p, v) { t[p] = v; return true; },
  });
}

/* ---------------- fake elements ---------------- */
function makeEl(tag) {
  const el = {
    tag, children: [], _ls: {}, style: {}, dataset: {},
    textContent: '', disabled: false, title: '', _html: '',
    classList: {
      _s: new Set(),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      toggle(c, f) { if (f === undefined) f = !this._s.has(c); f ? this._s.add(c) : this._s.delete(c); },
      contains(c) { return this._s.has(c); },
    },
    appendChild(c) { this.children.push(c); return c; },
    querySelector(sel) {
      this._subs = this._subs || {};
      if (!this._subs[sel]) this._subs[sel] = makeEl('span');
      return this._subs[sel];
    },
    querySelectorAll() { return []; },
    addEventListener(t, f) { (this._ls[t] = this._ls[t] || []).push(f); },
    fire(t, ev) { (this._ls[t] || []).slice().forEach(f => f(ev || { preventDefault() {} })); },
    click() { this.fire('click', { preventDefault() {} }); },
    getBoundingClientRect() { return { left: 0, top: 0, width: this.width || 960, height: this.height || 600 }; },
  };
  Object.defineProperty(el, 'innerHTML', {
    get() { return this._html; },
    set(v) { this._html = v; if (v === '') this.children = []; },
  });
  if (tag === 'canvas') { el.width = 300; el.height = 150; el.getContext = () => fake2d(); }
  return el;
}

const els = {};
globalThis.document = {
  getElementById(id) {
    if (!els[id]) {
      const isCanvas = id === 'game-canvas' || id === 'dlg-portrait';
      els[id] = makeEl(isCanvas ? 'canvas' : 'div');
      if (id === 'game-canvas') { els[id].width = 960; els[id].height = 600; }
    }
    return els[id];
  },
  createElement(tag) { return makeEl(tag); },
  _ls: {},
  addEventListener(t, f) { (this._ls[t] = this._ls[t] || []).push(f); },
  fire(t) { (this._ls[t] || []).forEach(f => f()); },
  querySelectorAll() { return []; },
};

globalThis.window = {};
globalThis.localStorage = {
  _d: {},
  getItem(k) { return k in this._d ? this._d[k] : null; },
  setItem(k, v) { this._d[k] = String(v); },
  removeItem(k) { delete this._d[k]; },
};
globalThis.vt = 0;
globalThis.performance = { now: () => globalThis.vt };
globalThis.__pending = null;
globalThis.requestAnimationFrame = cb => { globalThis.__pending = cb; return 1; };
globalThis.cancelAnimationFrame = () => { globalThis.__pending = null; };
globalThis.setTimeout = fn => { fn(); return 0; };
globalThis.setInterval = () => 0;
globalThis.clearInterval = () => {};

/* ---------------- load game + driver as one script ---------------- */
const files = ['sfx.js', 'sprites.js', 'data.js', 'save.js', 'game.js', 'village.js', 'main.js'];
let src = files.map(f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')).join('\n;\n');
src += '\n;\n' + fs.readFileSync(path.join(__dirname, process.argv[2] || 'driver.js'), 'utf8');
vm.runInThisContext(src, { filename: 'bramblewick-bundle.js' });
