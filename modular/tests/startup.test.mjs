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
    this.style = {}; this._html = ""; this.children = [];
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
  clearTimeout(id) { timers.delete(id); }
});
for (const match of get("dist/index.html").matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)) {
  vm.runInContext(match[2], ctx, {filename: match[1]});
}
const controls=radios.get("hairStyle");
assert.equal(controls.length,22);
assert.ok(ids.get("portrait").innerHTML.includes("<svg"));
assert.equal(JSON.parse(ids.get("json-preview").textContent).hairStyle,"long");
assert.ok(rows.has("accentColor"));
const newHair=controls.find(el=>el.value==="asymmetricWaves");
assert.ok(newHair);
newHair.checked=true;
await newHair.emit("change");
assert.equal(JSON.parse(ids.get("json-preview").textContent).hairStyle,"asymmetricWaves");
assert.match(ids.get("portrait").innerHTML,/M 278 68/);
console.log("Inicialização completa, 22 penteados e seleção do novo SVG aprovadas.");

const yaw=ids.get("head-yaw"),tilt=ids.get("head-tilt");
yaw.value="45";await yaw.emit("input");
assert.equal(JSON.parse(ids.get("json-preview").textContent).headYaw,45);
assert.match(ids.get("portrait").innerHTML,/character-1-turned-ear/);
await ids.get("pose-left-profile").click();
assert.equal(JSON.parse(ids.get("json-preview").textContent).headYaw,-90);
tilt.value="10";await tilt.emit("input");
assert.equal(JSON.parse(ids.get("json-preview").textContent).headTilt,10);
assert.match(ids.get("portrait").innerHTML,/rotate\(10 204 352\)/);
await ids.get("head-center").click();
assert.equal(JSON.parse(ids.get("json-preview").textContent).headYaw,0);
assert.equal(JSON.parse(ids.get("json-preview").textContent).headTilt,0);
assert.match(ids.get("portrait").innerHTML,/M 278 68/);
console.log("Controles de giro, perfil, inclinação e centralização aprovados.");

// Novas opções devem estar selecionáveis na interface, não só no motor SVG.
const customHTML=ids.get("custom-controls").innerHTML;
for(const name of ["pear","tapered","compact","droop","fox","hooded","roundIris"]){
  assert.ok(customHTML.includes('value="'+name+'"'),name);
}
for(const name of ["himeLayers","tideLob"]){
  const hair=controls.find(el=>el.value===name);
  assert.ok(hair,name);
  hair.checked=true;
  await hair.emit("change");
  assert.equal(JSON.parse(ids.get("json-preview").textContent).hairStyle,name);
  await ids.get("pose-right-profile").click();
  assert.equal(JSON.parse(ids.get("json-preview").textContent).headYaw,90);
  assert.equal(JSON.parse(ids.get("json-preview").textContent).hairStyle,name);
}
console.log("Novas opções da interface e penteados selecionáveis em perfil aprovados.");

await ids.get("head-center").click();
assert.doesNotMatch(get("dist/index.html"),/id="character-sheet"|id="character-classic"/);
const before=JSON.parse(ids.get("json-preview").textContent);
for(const key of ["faceStyle","eyeStyle","noseStyle","mouthStyle","earStyle","browStyle","neckStyle"]){
  assert.match(customHTML,new RegExp('id="variant-'+key+'"[^>]*>[^<]*(?:<option[^>]*>[^<]*</option>)*<option value="ficha">'));
  const select=ids.get("variant-"+key);
  select.value="ficha";await select.emit("change");
  const state=JSON.parse(ids.get("json-preview").textContent);
  assert.equal(state[key],"ficha");
  assert.equal(state.hairStyle,before.hairStyle);
}
const fichaHair=controls.find(el=>el.value==="ficha");
assert.ok(fichaHair);
fichaHair.checked=true;
await fichaHair.emit("change");
assert.equal(JSON.parse(ids.get("json-preview").textContent).hairStyle,"ficha");
await ids.get("pose-right-profile").click();
assert.equal(JSON.parse(ids.get("json-preview").textContent).headYaw,90);
assert.equal(ids.get("ficha-pose-hint").hidden,false);
await ids.get("pose-left-30").click();
assert.equal(JSON.parse(ids.get("json-preview").textContent).headYaw,-30);
assert.equal(ids.get("pose-left-30").attributes["aria-pressed"],"true");
assert.equal(ids.get("ficha-pose-hint").hidden,true);
assert.equal((ids.get("portrait").innerHTML.match(/data-ficha-pose="left30"/g)||[]).length,9);
await ids.get("pose-front").click();
assert.equal(ids.get("ficha-pose-hint").hidden,true);
assert.equal(JSON.parse(ids.get("json-preview").textContent).eyeStyle,"ficha");
console.log("Peças da ficha selecionáveis nos controles existentes e preservadas durante o giro.");
