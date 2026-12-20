(function(C){
"use strict";
const parts=C.fichaParts=Object.create(null);
const left30=C.fichaLeft30=Object.create(null);
const hasLeft30=s=>s.headYaw===-30;
const keys={
 "hair-back":"hairStyle","hair-front":"hairStyle",
 face:"faceStyle",eyes:"eyeStyle",eyebrows:"browStyle",nose:"noseStyle",mouth:"mouthStyle",ears:"earStyle",neck:"neckStyle"
};
const details={
 "hair-back-detail":"hair-back","hair-front-detail":"hair-front","face-detail":"face","eye-detail":"eyes",
 "eye-white":"eyes","brow-detail":"eyebrows","nose-detail":"nose","mouth-detail":"mouth","ear-detail":"ears","neck-detail":"neck"
};
const fallback={hairStyle:"bob",faceStyle:"soft",eyeStyle:"almond",browStyle:"soft",noseStyle:"delicate",mouthStyle:"thin",earStyle:"small",neckStyle:"slender"};
C.hasFichaParts=s=>Object.keys(fallback).some(k=>s[k]==="ficha");
C.fichaShowingFallback=s=>C.hasFichaParts(s)&&s.headYaw!==0&&!hasLeft30(s);
function substitutes(s){
 const next={...s};
 for(const [key,style] of Object.entries(fallback))if(s[key]==="ficha")next[key]=style;
 return next;
}
const prior=C.variant, priorBody=C.bodyCanvas;
C.bodyCanvas=s=>s.neckStyle==="ficha"&&(!s.headYaw||hasLeft30(s))&&!s.headTilt?priorBody({...s,neckStyle:"original"}):priorBody(s.neckStyle==="ficha"?{...s,neckStyle:fallback.neckStyle}:s);
const ink="#201d25";
C.fichaPath=(d,{fill="none",stroke=ink,width=1.8,opacity=1}={})=>
 `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Register the approved drawing on the existing canvas by matching the eye line,
 // the chin and the shoulders to the classic -30° pose; never mirror the fringe.
const fit30="matrix(.58 0 0 .65 55 0)";
const tones={
 "hair-back":{fcfcfc:0,"797a7d":-.50,a2a2a3:-.33,a7a7a8:-.31,b6b6b7:-.25,eeeeee:.28},
 "hair-front":{fdfdfd:.04,bababb:-.26},
 face:{fff:0},
 ears:{fff:0,b8b7ba:-.26},
 neck:{fff:0,a7a6a8:-.30,aaa9ab:-.27},
 eyes:{202020:-.63,212121:-.61,606060:.04,747474:.15,b6b6b6:.53,bababa:.55,f1f1f1:.89,eeeeee:.87}
};
function art30(part,s){
 const t=tones[part]||{};
 const color=part.startsWith("hair-")?s.hairColor:part==="eyes"?s.eyeColor:s.skinColor;
 const svg=left30[part].replace(/(fill|stop-color)="#([0-9a-f]{3,6})"/g,(m,a,k)=>
   Object.hasOwn(t,k)?a+'="'+C.shade(color,t[k])+'"':m
 );
 return '<g data-ficha-pose="left30" transform="'+fit30+'">'+svg+'</g>';
}
C.variant=(id,s,renderer)=>{
 if(!C.hasFichaParts(s))return prior(id,s,renderer);
 const compatible=substitutes(s);
 const at30=hasLeft30(s);
 if(s.headYaw&&!at30)return prior(id,compatible,renderer);
 if(at30&&id==="turned-neck"&&s.neckStyle==="ficha"&&!s.headTilt&&s.bodyStyle==="original"&&s.clothing==="none")return "";
 const part=at30&&id==="turned-ear"?"ears":details[id]||id;
 const own=keys[part]&&s[keys[part]]==="ficha";
 // Keep wider legacy skulls behind this cut. The ear is a different layer
 // and is not clipped, so neither the temple nor the lobe vanishes.
 if(at30&&s.hairStyle==="ficha"&&s.faceStyle!=="ficha"&&part==="face"){
   const markup=prior(id,compatible,renderer);
   if(!markup)return markup;
   const d=left30.face.match(/\sd="([^"]+)"/)[1];
   const pivot=C.headPose(compatible).chin;
   const align=(s.headTilt?`rotate(${s.headTilt} 204 ${pivot}) `:"")+fit30;
   const clip=id==="face"?`<defs><clipPath id="p30-classic-face-fit"><path d="${d}" transform="${align}"/></clipPath></defs>`:"";
   return clip+`<g clip-path="url(#p30-classic-face-fit)">${markup}</g>`;
 }
 if(!own||!(at30?left30[part]:parts[part]))return prior(id,compatible,renderer);
 const main=at30&&part==="ears"?"turned-ear":part;
 if(id!==main)return "";
 if(part==="neck"&&(s.headTilt||s.bodyStyle!=="original"||s.clothing!=="none")){
   return prior(id,compatible,renderer);
 }
 if(part==="mouth"&&(s.viseme!=="rest"||!["neutral","sad"].includes(s.expression))){
   return prior(id,compatible,renderer);
 }
 if(at30&&((part==="eyes"&&(s.eyesClosed||s.gaze!=="center"))||
   (part==="eyebrows"&&!["neutral","sad"].includes(s.expression)))){
   return prior(id,compatible,renderer);
 }
 const art=at30?art30(part,s):parts[part](s);
 return s.headTilt&&part!=="neck"?`<g transform="rotate(${s.headTilt} 204 ${s.faceStyle==="ficha"?(at30?347:357):C.headPose(compatible).chin})">${art}</g>`:art;
};
const frame=C.mouthFrame;
C.mouthFrame=(s,pose,active=true)=>frame(C.hasFichaParts(s)?substitutes(s):s,pose,active);
})(globalThis.SVGCharacter);
