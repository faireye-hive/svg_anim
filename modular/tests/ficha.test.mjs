import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const context=vm.createContext({});
for(const [,name,code] of readFileSync(new URL("../dist/index.html",import.meta.url),"utf8").matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)){
  if(name!=="src/ui.js"&&name!=="src/speech.js")vm.runInContext(code,context,{filename:name});
}
const C=context.SVGCharacter;
const state=C.validate({characterPreset:"ficha-frente",headYaw:45,headTilt:12,clothing:"shirt"});
assert.equal(state.headYaw,0);
assert.equal(state.headTilt,0);
const svg=C.renderSVG(state);
assert.match(svg,/viewBox="0 0 543 724"/);
assert.doesNotMatch(svg,/<image\b|href=|<script\b|data-component="clothing"/);
const required=["hair-back","neck","ears","face","eyes","eyebrows","nose","mouth","hair-front"];
const matches=[...svg.matchAll(/data-component="([^"]+)"><g style="mix-blend-mode:darken">([\s\S]*?)<\/g><\/g>/g)];
assert.deepEqual(matches.map(m=>m[1]).sort(),required.sort());
for(const [,part,content] of matches){
  const d=content.match(/ d="([^"]+)"/)[1];
  assert.ok(C.vectorGeometry.parse(d).length>0);
  assert.ok(d.length<=60000,part+" caminho editável");
  const edit={layer:part,scope:C.vectorScope(part,state),index:0,original:C.vectorHash(d),d:"M1 1L2 1L2 2Z"};
  const engine=new C.CharacterEngine({}, {...state,vectorEdits:[edit]});
  const exported=JSON.parse(engine.exportJSON());
  assert.equal(exported.characterPreset,"ficha-frente");
  assert.match(engine.exportSVG(),/d="M1 1L2 1L2 2Z"/);
  engine.update({characterPreset:"classico"});
  assert.doesNotMatch(engine.exportSVG(),/d="M1 1L2 1L2 2Z"/);
  engine.update({characterPreset:"ficha-frente"});
  assert.match(engine.exportSVG(),/d="M1 1L2 1L2 2Z"/);
}
assert.equal(C.validate({}).characterPreset,"classico");
assert.throws(()=>C.validate({characterPreset:"<img>"}));
console.log("Ficha: nove partes com curvas editáveis, JSON separado do clássico e sem imagens embutidas.");
const faceAsset=readFileSync(new URL("../assets/ficha/frontal/cabeca-limpa.svg",import.meta.url),"utf8");
assert.match(faceAsset,/viewBox="0 0 543 724"/);
assert.doesNotMatch(faceAsset,/<image\b|href=|<script\b/);
const paths=[...faceAsset.matchAll(/<path\b[^>]*\bd="([^"]+)"/g)];
assert.equal(paths.length,1);
assert.match(paths[0][1],/Z$/);
assert.ok(C.vectorGeometry.parse(paths[0][1]).length>4);
for(const [part,paths] of C.sheetFrontParts){
  for(const [,d] of paths) assert.ok(d.length<=60000,part+" caminho editável");
}
const oldEdit={layer:"face",scope:"face|preset=ficha-frente|pose=0",added:"v-old",part:"face",d:"M1 1L2 2"};
assert.doesNotMatch(C.renderSVG({...state,vectorEdits:[oldEdit]}),/data-vector-added="v-old"/);
