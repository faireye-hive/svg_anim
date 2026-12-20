(function(C){
"use strict";
const layers=["hair-back","hair-back-detail","hair-front","hair-front-detail","face","face-detail","eyes","eye-white","eye-detail","eyebrows","brow-detail","nose","nose-detail","mouth","mouth-detail","ears","ear-detail","turned-ear","neck","neck-detail","turned-neck","clothing","expression-effects"];
const parts={
 face:{label:"Rosto",layers:["face","face-detail"],target:"face"},
 eyes:{label:"Olhos",layers:["eyes","eye-white","eye-detail","expression-effects"],target:"eyes"},
 brows:{label:"Sobrancelhas",layers:["eyebrows","brow-detail"],target:"eyebrows"},
 nose:{label:"Nariz",layers:["nose","nose-detail"],target:"nose"},
 mouth:{label:"Boca",layers:["mouth","mouth-detail"],target:"mouth"},
 ears:{label:"Orelhas",layers:["ears","ear-detail","turned-ear"],target:"turned-ear"},
 hair:{label:"Cabelo",layers:["hair-back","hair-back-detail","hair-front","hair-front-detail"],target:"hair-front"},
 neck:{label:"Pescoço",layers:["neck-detail","turned-neck","neck"],target:"turned-neck"},
 body:{label:"Ombros e tronco",layers:["neck"],target:"neck"},
 clothes:{label:"Roupas",layers:["clothing"],target:"clothing"}
};
const groups={
 "hair-back":["hairStyle"],"hair-back-detail":["hairStyle"],"hair-front":["hairStyle"],"hair-front-detail":["hairStyle"],
 face:["faceStyle","noseStyle","mouthStyle"],"face-detail":["faceStyle"],
 eyes:["eyeStyle","expression","eyesClosed","gaze","faceStyle"],"eye-white":["eyeStyle","eyesClosed"],"eye-detail":["eyeStyle","eyesClosed"],
 eyebrows:["browStyle","expression","faceStyle"],"brow-detail":["browStyle","expression"],
 nose:["noseStyle","faceStyle"],"nose-detail":["noseStyle","faceStyle"],
 mouth:["mouthStyle","expression","viseme","faceStyle"],"mouth-detail":["mouthStyle","expression","viseme","faceStyle"],
 ears:["earStyle"],"ear-detail":["earStyle"],"turned-ear":["earStyle"],
 neck:["neckStyle","bodyStyle","faceStyle","clothing"],"neck-detail":["neckStyle","bodyStyle","faceStyle"],"turned-neck":["neckStyle","bodyStyle","faceStyle"],
 clothing:["clothing","bodyStyle","neckStyle","faceStyle"],"expression-effects":["expression","eyesClosed"]
};
function scope(layer,s){
 return [layer,...(groups[layer]||[]).map(k=>k+"="+s[k]),"yaw="+(s.headYaw||0),"tilt="+(s.headTilt||0)].join("|");}
// Movement belongs to the selected model and pose, but must survive
// animation: a blink, glance or viseme does not change a piece's position.
const transient=new Set(["expression","eyesClosed","gaze","viseme"]);
function offsetScope(layer,s){
 return [layer,...(groups[layer]||[]).filter(k=>!transient.has(k)).map(k=>k+"="+s[k]),
  "yaw="+(s.headYaw||0),"tilt="+(s.headTilt||0)].join("|");
}
const offsetLimit=2000;
function validateOffsets(list){
 if(!Array.isArray(list)||list.length>1500)throw new TypeError("Posições vetoriais inválidas.");
 const seen=new Set();
 return list.map(e=>{
   if(!e||!layers.includes(e.layer)||typeof e.scope!=="string"||!e.scope.startsWith(e.layer+"|")||
    e.scope.length>400||!/^[a-zA-Z0-9|=.+-]+$/.test(e.scope)||seen.has(e.scope)||
    ![e.x,e.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=offsetLimit))
    throw new TypeError("Posição vetorial inválida.");
   seen.add(e.scope);return {layer:e.layer,scope:e.scope,x:e.x,y:e.y};
 });
}
function offset(layer,s){
 const key=offsetScope(layer,s);
 return s.vectorOffsets?.find(e=>e.scope===key);
}
function translatePart(part,s,dx,dy){
 const next=new Map(s.vectorOffsets.map(e=>[e.scope,e]));
 const clamp=n=>Math.max(-offsetLimit,Math.min(offsetLimit,Math.round(n*100)/100));
 for(const layer of parts[part].layers){
   const key=offsetScope(layer,s),old=next.get(key);
   const x=clamp((old?.x||0)+dx),y=clamp((old?.y||0)+dy);
   if(x||y)next.set(key,{layer,scope:key,x,y});else next.delete(key);
 }
 return [...next.values()];
}
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
function validD(d){return typeof d==="string"&&d.length>0&&d.length<=60000&&/^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/.test(d)&&/^[\s]*[Mm]/.test(d);}
function color(v){return v==="none"||typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);}
function validate(list){
 if(!Array.isArray(list)||list.length>1500)throw new TypeError("Edições vetoriais inválidas.");
 return list.map(e=>{
   if(!e||typeof e!=="object"||!layers.includes(e.layer)||typeof e.scope!=="string"||e.scope.length>400||!e.scope.startsWith(e.layer+"|")||!validD(e.d))
     throw new TypeError("Caminho vetorial inválido.");
   const out={layer:e.layer,scope:e.scope,d:e.d};
   if(e.added!==undefined){
     if(typeof e.added!=="string"||!/^v[0-9a-z-]{1,60}$/.test(e.added)||!Object.hasOwn(parts,e.part)||parts[e.part].target!==e.layer)throw new TypeError("Camada inválida.");
     out.added=e.added;out.part=e.part;
   }else{
     if(!Number.isInteger(e.index)||e.index<0||e.index>10000||typeof e.original!=="string"||!/^[0-9a-f]{1,8}$/.test(e.original))throw new TypeError("Ponto de edição inválido.");
     out.index=e.index;out.original=e.original;
   }
   for(const k of ["stroke","fill"]){if(e[k]!==undefined){if(!color(e[k]))throw new TypeError("Cor vetorial inválida.");out[k]=e[k];}}
   if(e.width!==undefined){if(!Number.isFinite(e.width)||e.width<0||e.width>30)throw new TypeError("Espessura inválida.");out.width=e.width;}
   if(e.offset!==undefined){
     const o=e.offset;
     if(!o||![o.x,o.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=1e6))
       throw new TypeError("Posição da linha inválida.");
     if(o.x||o.y)out.offset={x:o.x,y:o.y};
   }
   return out;
 });
}
function attr(tag,key){const m=tag.match(new RegExp('\\s'+key+'\\s*=\\s*(["\\\'])([\\s\\S]*?)\\1'));return m?m[2]:null;}
function setAttr(tag,key,value){
 const re=new RegExp('\\s'+key+'\\s*=\\s*(["\\\'])[\\s\\S]*?\\1');
 if(re.test(tag))return tag.replace(re,' '+key+'="'+value+'"');
 return tag.replace(/\s*\/?>$/,m=>' '+key+'="'+value+'"'+m);
}
function pathTransform(base,x,y){
 return [base,x||y?`translate(${x} ${y})`:""].filter(Boolean).join(" ");
}
function apply(layer,s,markup){
 const edits=(s.vectorEdits||[]).filter(e=>e.layer===layer&&e.scope===scope(layer,s));
 if(!edits.length)return markup;
 const existing=new Map(edits.filter(e=>e.added===undefined).map(e=>[e.index,e]));
 let index=0;
 const out=markup.replace(/<path\b[^>]*>/g,tag=>{
   const e=existing.get(index++),d=attr(tag,"d");
   if(!e||d===null||hash(d)!==e.original)return tag;
   tag=setAttr(tag,"d",e.d);
   if(e.stroke!==undefined)tag=setAttr(tag,"stroke",e.stroke);
   if(e.fill!==undefined)tag=setAttr(tag,"fill",e.fill);
   if(e.width!==undefined)tag=setAttr(tag,"stroke-width",e.width);
   if(e.offset)tag=setAttr(tag,"transform",pathTransform(attr(tag,"transform"),e.offset.x,e.offset.y));
   return tag;
 });
 return out+edits.filter(e=>e.added!==undefined).map(e=>`<path data-vector-added="${e.added}" d="${e.d}" fill="${e.fill||"none"}" stroke="${e.stroke||"#242128"}" stroke-width="${e.width??2}" stroke-linecap="round" stroke-linejoin="round"${e.offset?` transform="${pathTransform(null,e.offset.x,e.offset.y)}"`:""}/>`).join("");
}
Object.assign(C,{vectorPathTransform:pathTransform,vectorParts:parts,vectorScope:scope,vectorHash:hash,validateVectorEdits:validate,applyVectorEdits:apply,vectorOffset:offset,vectorOffsetScope:offsetScope,validateVectorOffsets:validateOffsets,translateVectorPart:translatePart});
})(globalThis.SVGCharacter);
