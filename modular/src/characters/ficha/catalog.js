(function(C){
"use strict";
const parts=C.fichaParts=Object.create(null);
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
C.fichaShowingFallback=s=>C.hasFichaParts(s)&&s.headYaw!==0;
function substitutes(s){
 const next={...s};
 for(const [key,style] of Object.entries(fallback))if(s[key]==="ficha")next[key]=style;
 return next;
}
const prior=C.variant, priorBody=C.bodyCanvas;
C.bodyCanvas=s=>s.neckStyle==="ficha"&&!s.headYaw?priorBody({...s,neckStyle:"original"}):priorBody(s.neckStyle==="ficha"?{...s,neckStyle:fallback.neckStyle}:s);
const ink="#201d25";
C.fichaPath=(d,{fill="none",stroke=ink,width=1.8,opacity=1}={})=>
 `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
C.variant=(id,s,renderer)=>{
 if(!C.hasFichaParts(s))return prior(id,s,renderer);
 const compatible=substitutes(s);
 // A ficha original só contém arte final de frente. O giro usa os modelos
 // laterais que o estúdio já tem, sem achatar o desenho frontal da ficha.
 if(s.headYaw)return prior(id,compatible,renderer);
 const part=details[id]||id, own=keys[part]&&s[keys[part]]==="ficha";
 if(!own||!parts[part])return prior(id,compatible,renderer);
 if(part==="neck"&&(s.headTilt||s.bodyStyle!=="original"||s.clothing!=="none")){
   return prior(id,compatible,renderer);
 }
 if(part==="mouth"&&(s.viseme!=="rest"||!["neutral","sad"].includes(s.expression))){
   return prior(id,compatible,renderer);
 }
 if(id!==part)return "";
 const art=parts[part](s);
 return s.headTilt&&part!=="neck"?`<g transform="rotate(${s.headTilt} 204 ${s.faceStyle==="ficha"?357:C.headPose(compatible).chin})">${art}</g>`:art;
};
const frame=C.mouthFrame;
C.mouthFrame=(s,pose,active=true)=>frame(C.hasFichaParts(s)?substitutes(s):s,pose,active);
})(globalThis.SVGCharacter);
