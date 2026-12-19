import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const context = vm.createContext({});
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
for(const [,name,code] of html.matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)){
  if(name==="src/ui.js"||name==="src/speech.js")continue;
  vm.runInContext(code,context,{filename:name});
}
const C = context.SVGCharacter;
test("estado inicial solicitado", () => {
  for(const [key,value] of Object.entries({
    hairStyle:"long",hairColor:"#414b85",eyeColor:"#555555",
    skinColor:"#f7f6f2",expression:"sad",eyesClosed:false,headYaw:0,headTilt:0
  })) assert.equal(C.defaults[key],value);
});
test("todas as combinações geram camadas e referências internas válidas", () => {
  for (const hairStyle of C.choices.hairStyle)
    for (const expression of C.choices.expression)
      for (const eyesClosed of [false, true]) {
        const svg = C.renderSVG({ hairStyle, expression, eyesClosed });
        assert.match(svg, /xmlns="http:\/\/www.w3.org\/2000\/svg"/);
        assert.match(svg, /viewBox="0 0 400 500"/);
        const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
        assert.equal(new Set(ids).size, ids.length);
        for (const ref of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref[1]), ref[1]);
        for (const layer of ["hair-back", "neck", "ears", "face", "eyes", "eyebrows", "nose", "mouth", "hair-front"])
          assert.ok(svg.includes('data-component="' + layer + '"'), layer);
      }
});
test("cores inválidas, injeção e opções desconhecidas são recusadas", () => {
  for (const patch of [
    { hairColor: 'red" onload="alert(1)' }, { expression: "other" },
    { eyesClosed: "false" }, { hairStyle: "__proto__" }, { extra: true }
  ]) assert.throws(() => C.validate(patch));
  assert.equal(C.color(" #414B85 "), "#414b85");
  assert.equal(C.color("#abc"), null);
});
test("atualização atômica e piscada temporária não alteram o JSON", () => {
  const container = { innerHTML: "" };
  const engine = new C.CharacterEngine(container);
  const original = engine.exportJSON();
  assert.throws(() => engine.update({ hairColor: "#abcdef", expression: "invalid" }));
  assert.equal(engine.exportJSON(), original);
  engine.render({ eyesClosed: true });
  assert.equal(engine.exportJSON(), original);
  assert.match(engine.exportSVG(), /eye-clip-0/);
  engine.update({ eyesClosed: true, hairStyle: "short" });
  assert.equal(JSON.parse(engine.exportJSON()).eyesClosed, true);
  assert.doesNotMatch(engine.exportSVG(), /eye-clip-0/);
  engine.update(C.defaults);
  assert.equal(engine.exportJSON(), original);
  assert.match(engine.exportSVG(), /eye-clip-0/);
});
test("gradiente original e cores personalizadas", () => {
  const svg = C.renderSVG();
  for (const hex of ["#1a1a1a", "#4d4d4d", "#cccccc", "#e6e6e6", "#414b85", "#f7f6f2"])
    assert.ok(svg.includes(hex), hex);
  assert.ok(C.renderSVG({ skinColor: "#a66f50", hairColor: "#724b3b" }).includes("#a66f50"));
});
test("instâncias usam identificadores independentes", () => {
  const a = new C.CharacterEngine({}), b = new C.CharacterEngine({});
  assert.notEqual(a.prefix, b.prefix);
});

test("os novos contornos preservam identidade, olhar e piscada em todo o giro", () => {
  const styles=["droop","fox","hooded","roundIris"];
  for(const headYaw of [-90,-60,-45,0,45,60,90]){
    const render=(eyeStyle,extra={})=>C.variant("eyes",C.validate({eyeStyle,headYaw,expression:"neutral",...extra}),()=>"");
    const all=styles.map(style=>render(style));
    assert.equal(new Set(all).size,styles.length,"quatro desenhos diferentes a "+headYaw+"°");
    for(const [i,style] of styles.entries()){
      assert.match(all[i],/clipPath/);
      assert.doesNotMatch(all[i],/NaN|undefined|Infinity/);
      assert.notEqual(all[i],render(style,{gaze:"up"}));
      assert.notEqual(all[i],render(style,{expression:"angry"}));
      assert.doesNotMatch(render(style,{eyesClosed:true}),/clipPath|irisGrad/);
    }
  }
  const heads=["pear","tapered","compact"].map(faceStyle=>
    C.variant("face",C.validate({faceStyle}),()=>""));
  assert.ok(heads.every(x=>x.includes("<path")));
  assert.equal(new Set(heads).size,3);
});
