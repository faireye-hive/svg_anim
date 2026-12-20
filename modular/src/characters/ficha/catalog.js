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
// Register the supplied 3/4 geometry without altering its proportions.
// The pose is already drawn at this angle; no yaw transform is applied to it.
// Maintain the previous height and the reference point at the center of the rig.
const fit30="translate(37 0) scale(.65)";
// The original ink remains separate from the editable palette layers.
const mixWindow="M66 313 C109 273 146 222 163 173 C156 220 135 284 110 310 C153 269 187 218 205 141 C230 214 259 249 312 286 C319 342 318 409 314 463 C280 500 209 535 163 536 C128 501 98 453 87 403 C83 371 87 342 66 313 Z";
function art30(part,s){
 const ink=left30[part];
 if(!ink)return "";
 return `<g data-ficha-pose="left30" transform="${fit30}">${C.fichaPalette30(part,s,ink)}</g>`;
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
   const pivot=C.headPose(compatible).chin;
   const align=(s.headTilt?`rotate(${s.headTilt} 204 ${pivot}) `:"")+fit30;
   const clip=id==="face"?`<defs><clipPath id="p30-classic-face-fit"><path d="${mixWindow}" transform="${align}"/></clipPath></defs>`:"";
   return clip+`<g clip-path="url(#p30-classic-face-fit)">${markup}</g>`;
 }
 if(!own||!(at30?Object.hasOwn(left30,part):parts[part])){
   const artwork=prior(id,compatible,renderer);
   // With the ficha bob, the classic ear was too far into the face. Keep
   // the classic model, but register it to the opening in this specific pose.
   if(at30&&!s.headTilt&&s.hairStyle==="ficha"&&id==="turned-ear"&&artwork)
     return `<g transform="translate(291 228) scale(.76) translate(-272 -231)">${artwork}</g>`;
   return artwork;
 }
 const main=at30&&part==="ears"?"turned-ear":part;
 if(id!==main)return "";
 if(part==="neck"&&(s.headTilt||s.bodyStyle!=="original"||s.clothing!=="none")){
   return prior(id,compatible,renderer);
 }
 if(part==="mouth"&&(s.viseme!=="rest"||!["neutral","sad"].includes(s.expression))){
   return prior(id,compatible,renderer);
 }
 if(at30&&part==="eyebrows"&&!["neutral","sad"].includes(s.expression)){
   return prior(id,compatible,renderer);
 }
 const art=at30?art30(part,s):parts[part](s);
 return art&&s.headTilt&&part!=="neck"?`<g transform="rotate(${s.headTilt} 204 ${s.faceStyle==="ficha"?(at30?347:357):C.headPose(compatible).chin})">${art}</g>`:art;
};
const frame=C.mouthFrame;
C.mouthFrame=(s,pose,active=true)=>frame(C.hasFichaParts(s)?substitutes(s):s,pose,active);
})(globalThis.SVGCharacter);
