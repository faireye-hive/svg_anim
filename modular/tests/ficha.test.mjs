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
for(const yaw of [-90,-45,-30,0,30,45,90]){
 const turned=C.validate({...state,headYaw:yaw});
 assert.equal(C.fichaShowingFallback(turned),yaw!==0&&yaw!==-30);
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

const left={...state,headYaw:-30};
const leftSVG=C.renderSVG(left,"view-left-");
const marks=svg=>(svg.match(/data-ficha-pose="left30"/g)||[]).length;
assert.equal(marks(leftSVG),7);
// The supplied pose already encodes the perspective. Every visible part must
// share the same registration with one uniform scale, including mixed styles.
const fit30=svg=>[...svg.matchAll(/data-ficha-pose="left30" transform="([^"]+)"/g)].map(([,transform])=>transform);
const registration=fit30(leftSVG);
assert.equal(registration.length,7);
assert.equal(new Set(registration).size,1);
assert.match(registration[0],/^translate\([0-9.]+ [0-9.]+\) scale\([0-9.]+\)$/);

assert.equal(marks(C.renderSVG({...left,headYaw:30})),0);
const blinking=C.renderSVG({...left,eyesClosed:true});
assert.equal(marks(blinking),7);
assert.doesNotMatch(blinking,/data-source-part="olho-direito-iris-pupila"/);
const looking=C.renderSVG({...left,gaze:"right"},"gaze-left-");
assert.equal(marks(looking),7);
assert.match(looking,/clip-path="url\(#gaze-left-p30-palette-eye-direito\)"/);
assert.match(looking,/transform="translate\(4 0\)"/);
assert.equal(marks(C.renderSVG({...left,viseme:"a"})),6);
assert.equal(marks(C.renderSVG({...left,clothing:"sailor"})),6);
assert.equal(marks(C.renderSVG({...left,headTilt:12})),6);
for(const field of Object.keys(fields)){
  const basic=C.renderSVG({headYaw:-30,[field]:"ficha",expression:"neutral"},"detail-left-");
  assert.equal(marks(basic),field==="noseStyle"?0:1);
  for(const transform of fit30(basic))assert.equal(transform,registration[0],field);
}
const internal=new Set([...leftSVG.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
for(const [,ref] of leftSVG.matchAll(/url\(#([^)]+)\)/g))assert.ok(internal.has(ref),ref);
assert.doesNotMatch(leftSVG,/ id="(?:p30|v30)-|<image\b|href=|<script\b/);
assert.ok(leftSVG.includes('view-left-p30-'));
assert.doesNotMatch(C.renderSVG(left,"other-left-"),/id="view-left-/);
assert.equal(C.validate(JSON.parse(new C.CharacterEngine({},left).exportJSON())).headYaw,-30);
const source=readFileSync(new URL("../assets/ficha/esquerda30/personagem-anime-cabeca-modular.svg",import.meta.url),"utf8");
const paths=svg=>[...svg.matchAll(/<path d="([^"]+)" fill="#0a0a0a" fill-rule="evenodd"\/>/g)].map(([,d])=>d.replace(/(?<=\d)\.0(?!\d)/g,"")).sort();
assert.equal(paths(source).length,11);
assert.deepEqual(paths(leftSVG),paths(source),"O SVG fornecido é reproduzido sem alterar curvas ou traço.");
assert.match(leftSVG,/data-component="nose"><\/g>/);
assert.match(leftSVG,/data-source-part="olho-esquerdo-iris-pupila"/);
assert.match(leftSVG,/data-source-part="olho-direito-cilios"/);
assert.equal((leftSVG.match(/ id="/g)||[]).length,internal.size);
const recolor=C.renderSVG({...left,hairColor:"#b21f20",eyeColor:"#29a38f",skinColor:"#d9a583"});
assert.deepEqual(paths(recolor),paths(source));
assert.match(group(recolor,"hair-front"),/fill="#b21f20"/);
assert.doesNotMatch(group(recolor,"eyes"),/fill="#b21f20"/);
assert.match(group(recolor,"eyes"),/fill="url\(#character-irisGrad\)"/);
assert.match(recolor,new RegExp(C.shade("#29a38f",-59/85)));
assert.match(group(recolor,"face"),/fill="#d9a583"/);
assert.match(group(recolor,"neck"),/fill="#d9a583"/);
assert.match(group(recolor,"turned-ear"),/fill="#d9a583"/);
assert.doesNotMatch(C.renderSVG({...left,headYaw:0}),/data-ficha-color/);
assert.doesNotMatch(C.renderSVG({...left,headYaw:-45}),/data-ficha-color/);
const mixed=C.renderSVG({...left,neckStyle:"original",earStyle:"original",mouthStyle:"original"});
assert.match(group(mixed,"neck"),/<path/);
assert.doesNotMatch(group(mixed,"neck"),/data-ficha-color/);
assert.match(group(mixed,"face"),/fill="#deae86"/);
assert.match(group(mixed,"turned-ear"),/translate\(291 228\) scale\(\.76\)/);
assert.match(group(mixed,"mouth"),/<path/);
console.log("A pose de 30° mantém os traços originais e respeita paleta, piscada, olhar e peças mistas.");
