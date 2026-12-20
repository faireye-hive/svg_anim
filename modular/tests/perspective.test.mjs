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
// Sample the actual rendered face contour, including nested transforms used
// for the original pen outline in profile. A CSS zoom or a hair-only fix
// must not let a shrunken skull pass this regression.
function faceBox(yaw,faceStyle){
 const svg=C.renderSVG({headYaw:yaw,faceStyle,hairStyle:"bald"});
 const layer=svg.split('data-component="face">')[1],d=layer.match(/<path\b[^>]*?\sd="([^"]+)"/);
 assert.ok(d);
 const ops=[...layer.slice(0,d.index).matchAll(/(matrix|scale|translate)\(([^)]+)\)/g)]
   .map(([,op,n])=>[op,n.trim().split(/[ ,]+/).map(Number)]).reverse();
 const pts=[];
 for(const seg of C.vectorGeometry.segments(C.vectorGeometry.parse(d[1])))
   for(let j=0;j<=8;j++){
    let {x,y}=C.vectorGeometry.pointAt(seg,j/8);
    for(const [op,[a,b,c,d,e,f]] of ops){
     if(op==="matrix")[x,y]=[a*x+c*y+e,b*x+d*y+f];
     else if(op==="scale"){x*=a;y*=b??a;}
     else{x+=a;y+=b??0;}
    }
    pts.push([x,y]);
   }
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 return {l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
}
for(const style of C.choices.faceStyle){
 const front=faceBox(0,style);
 let prev;
 for(const a of [1,15,30,45,55,59,60,61,65,75,82,85,89,90]){
   const b=faceBox(a,style),left=faceBox(-a,style);
   assert.ok((b.b-b.t)/(front.b-front.t)>.94,"head lost height: "+style+" at "+a);
   assert.ok((b.r-b.l)/(front.r-front.l)>.91,"skull collapsed: "+style+" at "+a);
   if(style==="ficha"&&a===30){
     assert.ok((left.b-left.t)/(front.b-front.t)>.94,"hand-drawn 30° preserves skull height");
     assert.ok(left.l>65&&left.r<325,"hand-drawn 30° face registered to the studio");
   }else assert.ok(Math.abs(left.l+b.r-408)<.05&&Math.abs(left.r+b.l-408)<.05,"yaw symmetry for existing or fallback views");
   if(prev&&a-prev.a===1) for(const k of ["l","r","t","b"])
     assert.ok(Math.abs(b[k]-prev.b[k])<5,"silhouette popped at "+a+"°");
   prev={a,b};
 }
}
for(const yaw of [45,55,59,60,61,65,75,90]){
 const svg=C.renderSVG({headYaw:yaw,hairStyle:"bald",expression:"neutral"});
 const eyes=svg.split('data-component="eyes">')[1].split('data-component="')[0];
 assert.equal((eyes.match(/fill="url\(#character-irisGrad\)"/g)||[]).length,yaw<55?2:1,"one iris per visible eye");
 assert.doesNotMatch(eyes,/side-eye-clip/,"no duplicate overlaid side eye");
 if(yaw>=55)assert.doesNotMatch(eyes,/eye-clip-1/,"far eye occluded");
}

assert.notEqual(C.renderSVG({headYaw:90,eyesClosed:true}),C.renderSVG({headYaw:90,eyesClosed:false}));
assert.match(C.renderSVG({headYaw:90,viseme:"a"}),/#514148/);
assert.doesNotMatch(C.renderSVG({headYaw:0}),/side-eye-clip/);
assert.match(C.renderSVG({headYaw:-90}),/translate\(408 0\) scale\(-1 1\)/);
assert.match(C.renderSVG({headTilt:10}),/rotate\(10 204 352\)/);
console.log(count+" combinações de perspectiva, expressões, penteados e feições aprovadas.");
// The designer cuts use homologous curves throughout yaw, not a generic profile
// after a threshold. Their optional motion animates a loose lock, never the skull.
for(const hairStyle of ["himeLayers", "tideLob"]){
 const s=C.validate({hairStyle}), render=t=>C.atelierHair(s,t,"hair-front");
 const paths=t=>Array.from(render(t).matchAll(/<path d="([^"]+)"/g),m=>m[1]);
 const coordinates=d=>d.match(/-?\d+(?:\.\d+)?/g).map(Number);
 const front=paths(0),side=paths(1);
 assert.notDeepEqual(front,side);
 const mid=paths(.5);
 for(let i=0;i<mid.length;i++){
  const a=coordinates(front[i]),b=coordinates(side[i]),m=coordinates(mid[i]);
  assert.equal(a.length,b.length);
  assert.ok(m.every((v,j)=>Math.abs(v-(a[j]+b[j])/2)<=.051),"continuous lock geometry");
 }
 for(const yaw of [-90,0,90]){
   const config={hairStyle,headYaw:yaw};
   assert.match(C.renderSVG({...config,hairMotion:true}),/<animateTransform/);
   assert.doesNotMatch(C.renderSVG(config),/<animateTransform/);
 }
}
