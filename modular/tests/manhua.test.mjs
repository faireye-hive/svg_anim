import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const context=vm.createContext({});
for(const [,name,code] of readFileSync(new URL("../dist/index.html",import.meta.url),"utf8").matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)){
  if(name!=="src/ui.js"&&name!=="src/speech.js") vm.runInContext(code, context, {filename:name});
}
const C=context.SVGCharacter;
const countIris=svg=>(svg.match(/fill="url\(#character-irisGrad\)"/g)||[]).length;
const layers=["face","eyes","mouth","hair-back","hair-front"];
const art=(s,k)=>C.variant(k,C.validate(s),()=>null);
for(const model of Object.values(C.manhuaPresets)){
  const signatures=new Map();
  for(const yaw of [-90,-60,-45,-30,0,30,45,60,90]){
    const s={...model,headYaw:yaw};
    const svg=C.renderSVG(s);
    assert.doesNotMatch(svg,/<image\b|NaN|Infinity|undefined/);
    checkIDs(svg);
    for(const layer of layers){
      const path=art(s,layer);
      assert.ok(path?.includes("<path"),"exported editable layer "+layer);
      if(!signatures.has(layer)) signatures.set(layer,new Set());
      if(yaw>=0) signatures.get(layer).add(path);
    }
    assert.equal(countIris(C.renderSVG({...s,eyesClosed:true})),0);
    assert.equal(countIris(svg),Math.abs(yaw)>=60?1:2);
    const engine=new C.CharacterEngine({},s);
    const loaded=new C.CharacterEngine({},JSON.parse(engine.exportJSON()));
    assert.equal(loaded.exportJSON(),engine.exportJSON());
    assert.deepEqual(engine.state.headYaw,yaw);
    assert.notEqual(C.mouthFrame(engine.state,C.mouthPoses.a),C.mouthFrame(engine.state,C.mouthPoses.rest,false));
  }
  for(const layer of ["face","hair-back","hair-front"])assert.equal(signatures.get(layer).size,5);
  for(const style of C.choices.eyeStyle) assert.doesNotMatch(C.renderSVG({...model,eyeStyle:style,headYaw:45}),/NaN|undefined/);
  for(const yaw of [-90,-45,0,45,90]) {
    const s=C.validate({...model,headYaw:yaw,headTilt:12});
    for(const layer of layers) assert.match(art(s,layer),/rotate\(12 204 35[02]\)/);
  }
}
function checkIDs(svg){
  const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const [,id] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(id),id);
}
console.log("Retratos manhua verificados nos dois lados: camadas, ângulos, olhos, fala e JSON.");
