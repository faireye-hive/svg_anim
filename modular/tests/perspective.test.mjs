import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
const ctx=vm.createContext({});
for(const [,name,code] of html.matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)){
 if(name==="src/ui.js"||name==="src/speech.js")continue;
 vm.runInContext(code,ctx,{filename:name});
}
const C=ctx.SVGCharacter;
assert.equal(C.validate({hairStyle:"long"}).headYaw,0);
assert.equal(C.validate({hairStyle:"long"}).headTilt,0);
assert.throws(()=>C.validate({headYaw:91}));
assert.throws(()=>C.validate({headTilt:-16}));
assert.throws(()=>C.validate({headYaw:"90"}));
let count=0;
function checkSVG(svg){
 assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,"duplicate SVG IDs");
 for(const match of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(match[1]),match[1]);
}
for(const hairStyle of C.choices.hairStyle)
 for(const headYaw of [-90,-60,-45,-15,0,15,45,60,90])
  for(const expression of ["neutral","happy","angry","crying"])
   for(const eyesClosed of [false,true]){
    checkSVG(C.renderSVG({hairStyle,headYaw,expression,eyesClosed,headTilt:headYaw?3:0,faceStyle:"angular",bodyStyle:"masculine",clothing:"shirt"}));
    count++;
   }
for(const faceStyle of C.choices.faceStyle)
 for(const noseStyle of C.choices.noseStyle)
  for(const headYaw of [-90,45,90]){
   const state=C.validate({faceStyle,noseStyle,headYaw,headTilt:0,mouthStyle:"grin",viseme:"a"});
   checkSVG(C.renderSVG(state));
   assert.doesNotMatch(C.mouthFrame(state,C.mouthPoses.a),/undefined|NaN/);
   count++;
  }
assert.ok(C.renderSVG({headYaw:90}).includes(C.userProfileData.faceRibbon),"perfil usa o traçado fornecido");
assert.ok(C.renderSVG({headYaw:60}).includes(C.userProfileData.eyeRim),"vista de 60° usa o olho do traçado");
assert.notEqual(C.renderSVG({headYaw:90,eyesClosed:true}),C.renderSVG({headYaw:90,eyesClosed:false}));
assert.match(C.renderSVG({headYaw:90,viseme:"a"}),/#514148/);
assert.doesNotMatch(C.renderSVG({headYaw:0}),/side-eye-clip/);
assert.match(C.renderSVG({headYaw:-90}),/translate\(408 0\) scale\(-1 1\)/);
assert.match(C.renderSVG({headTilt:10}),/rotate\(10 204 352\)/);
console.log(count+" combinações de perspectiva, expressões, penteados e feições aprovadas.");
