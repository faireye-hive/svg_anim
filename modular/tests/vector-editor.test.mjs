import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const html=readFileSync(new URL("../dist/index.html",import.meta.url),"utf8"),ctx=vm.createContext({});
for(const [,name,code] of html.matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)){
 if(name==="src/ui.js"||name==="src/speech.js")continue;
 vm.runInContext(code,ctx,{filename:name});
}
const C=ctx.SVGCharacter,G=C.vectorGeometry,s=C.validate({});
const plain=x=>JSON.parse(JSON.stringify(x));
const parsed=G.parse("m10 10 h20 v10 q10 10 20 0 t20 0 c1 2 3 4 5 6 s4 5 6 7 a10 12 30 0 1 20 20 z");
assert.equal(parsed[0].type,"M");
assert.equal(parsed.at(-1).type,"Z");
assert.ok(parsed.some(p=>p.type==="C"));
assert.equal(G.serialize(G.parse(G.serialize(parsed))),G.serialize(parsed));
assert.throws(()=>G.parse("M0 0 C1 2"));
const curve=G.parse("M0 0 C10 20 30 20 40 0");
const seg=G.segments(curve)[0],mid=G.pointAt(seg,.5);
const split=G.split(curve,1,.5),splitMid=split[1].points.at(-1);
assert.deepEqual(plain(mid),plain(splitMid));
G.movePoint(split,1,2,{x:22,y:17});
assert.equal(split[1].points[2].x,22);
assert.equal(G.removeAnchor(split,1).length,2);
assert.match(G.fromNodes([{x:0,y:0},{x:10,y:10,dx:3,dy:2},{x:20,y:0}],true),/C.*Z/);
const faceMarkup=C.renderSVG(s).split('data-component="face">')[1];
const original=faceMarkup.match(/<path\b[^>]*?\sd="([^"]+)"/)[1];
const edit={layer:"face",scope:C.vectorScope("face",s),index:0,original:C.vectorHash(original),d:"M10 10 L20 20",stroke:"#123456",width:3};
const added={layer:"nose",scope:C.vectorScope("nose",s),added:"vtest1",part:"nose",d:"M1 2 Q3 4 5 6",stroke:"#abcdef",fill:"none",width:1.5};
const edited=C.validate({vectorEdits:[edit,added]});
const svg=C.renderSVG(edited);
assert.match(svg,/d="M10 10 L20 20"[^>]*stroke="#123456"/);
assert.match(svg,/data-vector-added="vtest1"/);
assert.doesNotMatch(C.renderSVG({...edited,faceStyle:"square",noseStyle:"small"}),/d="M10 10 L20 20"/);
assert.doesNotMatch(C.renderSVG({...edited,headYaw:45}),/data-vector-added="vtest1"/);
assert.throws(()=>C.validate({vectorEdits:[{...edit,d:'M0 0"/><script>alert(1)</script>'}]}));
assert.throws(()=>C.validate({vectorEdits:[{...added,stroke:"url(https://example.com)"}]}));
assert.throws(()=>C.validate({vectorEdits:[{...added,layer:"face"}]}));
let count=0;
for(const hairStyle of C.choices.hairStyle)
 for(const headYaw of [-90,0,45,90])
  for(const faceStyle of ["original","square"]){
   const scene=C.renderSVG({hairStyle,headYaw,faceStyle,bodyStyle:"feminine",clothing:"dress",mouthStyle:"grin",noseStyle:"simple"});
   for(const m of scene.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)){G.parse(m[1]);count++;}
  }
console.log("Editor vetorial aprovado. "+count+" caminhos existentes reconhecidos.");

const moved=C.validate({vectorOffsets:C.translateVectorPart("face",s,18,-9)});
const movedSVG=C.renderSVG(moved);
assert.match(movedSVG,/data-component="face" transform="translate\(18 -9\)"/);
assert.doesNotMatch(movedSVG,/data-component="(?:mouth|hair-front)" transform=/);
assert.ok(movedSVG.includes(original),"Mover a peça não altera as curvas originais.");
assert.doesNotMatch(C.renderSVG({...moved,headYaw:30}),/data-component="face" transform=/);
assert.doesNotMatch(C.renderSVG({...moved,faceStyle:"soft"}),/data-component="face" transform=/);
assert.equal(C.translateVectorPart("face",moved,-18,9).length,0);
const movedEyes=C.validate({vectorOffsets:C.translateVectorPart("eyes",s,2.75,6)});
for(const animation of [{expression:"happy"},{eyesClosed:true},{gaze:"right"}]){
 assert.match(C.renderSVG({...movedEyes,...animation}),/data-component="eyes" transform="translate\(2\.75 6\)"/);
}
const movedMouth=C.validate({vectorOffsets:C.translateVectorPart("mouth",s,-2,8)});
assert.match(C.renderSVG({...movedMouth,viseme:"a"}),/data-component="mouth" transform="translate\(-2 8\)"/);
const engine=new C.CharacterEngine({},moved);
assert.equal(C.renderSVG(JSON.parse(engine.exportJSON())),movedSVG);
for(const bad of [{...moved.vectorOffsets[0],x:Infinity},{...moved.vectorOffsets[0],y:"10"},{...moved.vectorOffsets[0],x:5000}])
 assert.throws(()=>C.validate({vectorOffsets:[bad]}));
assert.throws(()=>C.validate({vectorOffsets:[moved.vectorOffsets[0],moved.vectorOffsets[0]]}));
assert.equal(C.validate({vectorEdits:[edit]}).vectorOffsets.length,0);
console.log("Arraste vetorial com curvas intactas, escopo por modelo/giro, animação e JSON aprovados.");

const withMovedLines=C.validate({vectorEdits:[
 {...edit,d:original,offset:{x:3.5,y:-2}},
 {...added,offset:{x:-6,y:1.25}}
]});
const movedLinesSVG=C.renderSVG(withMovedLines);
assert.match(movedLinesSVG,/data-vector-added="vtest1"[^>]+transform="translate\(-6 1\.25\)"/);
assert.ok(movedLinesSVG.includes('d="'+original+'"'));
assert.match(movedLinesSVG,/stroke="#123456"[^>]+transform="translate\(3\.5 -2\)"/);
const posedLinesSVG=C.renderSVG({...withMovedLines,headYaw:30});
assert.doesNotMatch(posedLinesSVG,/translate\((3\.5 -2|-6 1\.25)\)/);
assert.equal(C.renderSVG(JSON.parse(new C.CharacterEngine({},withMovedLines).exportJSON())),movedLinesSVG);
assert.equal(C.vectorPathTransform("scale(.5) rotate(7)",3.5,-2),"scale(.5) rotate(7) translate(3.5 -2)");
const source='<path d="M0 0 L1 1" transform="rotate(15)"/><path d="M1 1 L2 2"/>';
assert.equal(C.applyVectorEdits("face",{...s,vectorEdits:[{...edit,original:C.vectorHash("M0 0 L1 1"),d:"M0 0 L1 1",stroke:undefined,width:undefined,offset:{x:3.5,y:-2}}]},source),
 '<path d="M0 0 L1 1" transform="rotate(15) translate(3.5 -2)"/><path d="M1 1 L2 2"/>');
for(const offset of [null,{x:"5",y:3},{x:2,y:Infinity},{x:1e9,y:0}])
 assert.throws(()=>C.validate({vectorEdits:[{...edit,offset}]}));
assert.equal(C.validate({vectorEdits:[{...edit,offset:{x:0,y:0}}]}).vectorEdits[0].offset,undefined);
console.log("Posições individuais validadas, com curvas, estilos, ordem de transformações e escopo preservados.");
