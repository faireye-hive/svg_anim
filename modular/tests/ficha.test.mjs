import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const context=vm.createContext({});
for(const [,name,code] of readFileSync(new URL("../dist/index.html",import.meta.url),"utf8").matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)){
 if(name!=="src/ui.js"&&name!=="src/speech.js")vm.runInContext(code,context,{filename:name});
}
const C=context.SVGCharacter;
const fields={faceStyle:"face",eyeStyle:"eyes",mouthStyle:"mouth",noseStyle:"nose",earStyle:"ears",browStyle:"eyebrows",neckStyle:"neck",hairStyle:"hair-front"};
const choices=Object.fromEntries(Object.keys(fields).map(k=>[k,"ficha"]));
const group=(svg,id)=>svg.split('data-component="'+id+'">')[1]?.split(/<g id="character-[^"]+" data-component=/)[0]||"";
const baseline=C.renderSVG({expression:"neutral"});
for(const [field,part] of Object.entries(fields)){
 assert.ok(C.choices[field].includes("ficha"),field);
 const state=C.validate({[field]:"ficha",expression:"neutral"});
 const svg=C.renderSVG(state);
 assert.match(svg,/viewBox="0 0 400 500"/);
 assert.doesNotMatch(svg,/<image\b|href=|<script\b/);
 for(const k of Object.keys(fields))assert.equal(state[k],k===field?"ficha":C.defaults[k]);
 assert.notEqual(group(svg,part),group(baseline,part));
 if(field!=="faceStyle"&&field!=="eyeStyle")assert.equal(group(svg,"eyes"),group(baseline,"eyes"));
 if(!["faceStyle","hairStyle"].includes(field))assert.equal(group(svg,"face"),group(baseline,"face"));
 for(const d of C.fichaParts[part](state).matchAll(/<path[^>]*? d="([^"]+)"/g)) assert.ok(C.vectorGeometry.parse(d[1]).length,part);
}
const state=C.validate({...choices,expression:"neutral",skinColor:"#deae86"});
const portrait=C.renderSVG(state);
assert.match(portrait,/#deae86/);
assert.notEqual(group(C.renderSVG({...state,eyesClosed:true}),"eyes"),group(portrait,"eyes"));
assert.notEqual(group(C.renderSVG({...state,gaze:"left"}),"eyes"),group(portrait,"eyes"));
assert.notEqual(group(C.renderSVG({...state,viseme:"a"}),"mouth"),group(portrait,"mouth"));
assert.match(C.renderSVG({...state,headTilt:10}),/rotate\(10 204 357\)/);
assert.match(C.renderSVG({...state,clothing:"sailor"}),/data-component="clothing"/);
for(const yaw of [-90,-45,0,45,90]){
 const turned=C.validate({...state,headYaw:yaw});
 assert.equal(C.fichaShowingFallback(turned),yaw!==0);
 assert.equal(turned.eyeStyle,"ficha");
 assert.match(C.renderSVG(turned),new RegExp('data-component="'+(yaw?"turned-ear":"ears")+'"'));
}
const legacy=C.validate({characterPreset:"ficha-frente",...C.defaults});
for(const k of Object.keys(fields))assert.equal(legacy[k],"ficha");
assert.equal(C.validate({characterPreset:"classico"}).faceStyle,"original");
assert.equal(C.validate({}).characterPreset,undefined);
assert.throws(()=>C.validate({characterPreset:"<img>"}));
const d=group(portrait,"face").match(/ d="([^"]+)"/)[1];
const edit={layer:"face",scope:C.vectorScope("face",state),index:0,original:C.vectorHash(d),d:"M1 1L2 1L2 2Z"};
const engine=new C.CharacterEngine({}, {...state,vectorEdits:[edit]});
assert.match(engine.exportSVG(),/d="M1 1L2 1L2 2Z"/);
engine.update({faceStyle:"original"});assert.doesNotMatch(engine.exportSVG(),/d="M1 1L2 1L2 2Z"/);
engine.update({faceStyle:"ficha"});assert.match(engine.exportSVG(),/d="M1 1L2 1L2 2Z"/);
console.log("Peças independentes, cores, fala, piscada, giro, migração do JSON e edições vetoriais aprovados.");
