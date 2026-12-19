// Testes dos eventos da interface com um DOM mínimo simulado.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const root = new URL("../", import.meta.url);
const get = p => readFileSync(new URL(p, root), "utf8");
const ids = new Map(), radios = new Map(), rows = new Map(), timers = new Map(), blobs = new Map();
let timerId = 0, lastDownload = null, copied = null;
class Element {
  constructor(tag = "div") {
    this.tag = tag; this.listeners = {}; this.dataset = {}; this.attributes = {};
    this.value = ""; this.checked = false; this.disabled = false; this.textContent = "";
    this.style = {}; this._html = ""; this.children = []; this.paused=true; this.currentTime=0;
  }
  set innerHTML(value) {
    this._html = value;
    if (this.id === "custom-controls") {
      for (const m of value.matchAll(/<select id="([^"]+)"/g)) {
        const el=new Element("select");el.id=m[1];ids.set(m[1],el);
      }
    }
    if (this.id === "hair-options" || this.id === "expression-options") {
      const list = [...value.matchAll(/name="([^"]+)" value="([^"]+)"/g)].map(m => {
        const el = new Element("input"); el.name = m[1]; el.value = m[2]; return el;
      });
      if (list.length) radios.set(list[0].name, list);
    }
    if (this.id === "color-controls") {
      for (const m of value.matchAll(/data-color="([^"]+)"/g)) {
        const key = m[1], row = new Element(), picker = new Element("input"), hex = new Element("input");
        row.picker = picker; row.hex = hex;
        const section = value.split('data-color="' + key + '"')[1].split('data-color="')[0];
        row.swatches = [...section.matchAll(/data-value="([^"]+)"/g)].map(match => {
          const el = new Element("button"); el.dataset.value = match[1]; return el;
        });
        rows.set(key, row);
      }
    }
  }
  get innerHTML() { return this._html; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  async emit(type) { await Promise.all((this.listeners[type] || []).map(fn => fn({ target: this }))); }
  setAttribute(k, v) { this.attributes[k] = v; }
  removeAttribute(k) { delete this.attributes[k]; }
  querySelector(sel) {
    if (sel === 'input[type="color"]') return this.picker;
    if (sel === 'input[type="text"]') return this.hex;
    if(sel==="svg")return null;
    throw new Error("Seletor desconhecido: " + sel);
  }
  querySelectorAll(sel) { if (sel === ".swatch") return this.swatches; throw new Error(sel); }
  appendChild(el) { this.children.push(el); }
  remove() {}
  select() {}
  focus() {}
  pause() { this.paused=true; }
  click() { if (this.tag === "a") lastDownload = { href: this.href, name: this.download }; return this.emit("click"); }
}
for (const m of get("src/template.html").matchAll(/\bid="([^"]+)"/g)) {
  const el = new Element(); el.id = m[1]; ids.set(m[1], el);
}
const document = {
  hidden: false, body: new Element("body"), activeElement: new Element(),
  getElementById(id) { if (!ids.has(id)) throw new Error("ID ausente: " + id); return ids.get(id); },
  querySelectorAll(sel) {
    const m = sel.match(/^input\[name="([^"]+)"\]$/);
    if (m) return radios.get(m[1]) || [];
    throw new Error(sel);
  },
  querySelector(sel) {
    const m = sel.match(/^\[data-color="([^"]+)"\]$/);
    if (m) return rows.get(m[1]);
    throw new Error(sel);
  },
  addEventListener() {},
  createElement(tag) { return new Element(tag); },
  execCommand() { return false; },
  createRange() { return { selectNodeContents() {} }; }
};
const ctx = vm.createContext({
  document, navigator: { clipboard: { async writeText(s) { copied = s; } } },
  window: { addEventListener() {}, getSelection() { return { removeAllRanges() {}, addRange() {} }; } },
  Blob, URL: {
    createObjectURL(blob) { const key = "blob:" + blobs.size; blobs.set(key, blob); return key; },
    revokeObjectURL(key) { blobs.delete(key); }
  },
  setTimeout(fn, delay) { const id = ++timerId; timers.set(id, { fn, delay }); return id; },
  clearTimeout(id) { timers.delete(id); },
  cancelAnimationFrame() {},
  requestAnimationFrame() { return 0; }
});
for (const match of get("dist/index.html").matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)) {
  vm.runInContext(match[2], ctx, {filename: match[1]});
}
const byId = id => ids.get(id);
const state = () => JSON.parse(byId("json-preview").textContent);
const initial = state();
assert.equal(initial.hairColor, "#414b85");
assert.equal(initial.eyeColor, "#555555");
assert.equal(initial.skinColor, "#f7f6f2");
assert.equal(initial.expression, "sad");
assert.equal(initial.eyesClosed, false);
const select = async (key, value) => {
  const list = radios.get(key);
  list.forEach(el => { el.checked = el.value === value; });
  await list.find(el => el.checked).emit("change");
};
await select("hairStyle", "short"); await select("expression", "happy");
assert.equal(state().hairStyle, "short"); assert.equal(state().expression, "happy");
byId("eyes-closed").checked = true; await byId("eyes-closed").emit("change");
assert.equal(state().eyesClosed, true); assert.equal(byId("blink").disabled, true);
await rows.get("hairColor").swatches[2].click(); assert.equal(state().hairColor, "#724b3b");
rows.get("skinColor").hex.value = "#A66F50"; await rows.get("skinColor").hex.emit("change");
assert.equal(state().skinColor, "#a66f50");
rows.get("skinColor").hex.value = "invalid"; await rows.get("skinColor").hex.emit("change");
assert.equal(state().skinColor, "#a66f50");
await byId("reset").click(); assert.deepEqual(state(), initial);
await byId("blink").click();
assert.equal(state().eyesClosed, false);
assert.doesNotMatch(byId("portrait").innerHTML, /eye-clip-0/);
const blinkTimer = [...timers.values()].find(t => t.delay === 150);
assert.ok(blinkTimer); blinkTimer.fn();
assert.match(byId("portrait").innerHTML, /eye-clip-0/);
byId("auto-blink").checked = true; await byId("auto-blink").emit("change");
assert.ok([...timers.values()].some(t => t.delay >= 3500 && t.delay <= 6500));
byId("auto-blink").checked = false; await byId("auto-blink").emit("change");
await byId("copy-json").click(); assert.deepEqual(JSON.parse(copied), initial);
await byId("export-svg").click();
assert.equal(lastDownload.name, "personagem.svg");
assert.match(await blobs.get(lastDownload.href).text(), /<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
byId("json-file").files = [{ size: 50, async text() { return '{"hairStyle":"ponytail","expression":"angry"}'; } }];
await byId("json-file").emit("change");
assert.equal(state().hairStyle, "ponytail"); assert.equal(state().expression, "angry");
byId("json-file").files = [{ size: 20, async text() { return '{"expression":"invalid"}'; } }];
await byId("json-file").emit("change");
assert.equal(state().expression, "angry");
ctx.navigator.clipboard = null;
await byId("copy-json").click(); assert.equal(byId("json-details").open, true);
assert.match(byId("status").textContent, /Ctrl\+C/);
console.log("Interface simulada passou nos testes de controles, cores, piscada, cópia, exportação e importação.");
