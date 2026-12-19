(function(C){
"use strict";
// These are opt-in presets. A portrait shares the same SVG layers, validation,
// color controls and vector-editing mechanism as the original character.
const shared={
 faceStyle:"manhua",eyeStyle:"almond",noseStyle:"delicate",earStyle:"original",
 browStyle:"soft",mouthStyle:"soft",expression:"neutral",eyesClosed:false,gaze:"center",viseme:"rest",
 bodyStyle:"original",neckStyle:"original",clothing:"none",hairMotion:false
};
C.manhuaPresets=Object.freeze({
 "manhua-bob":Object.freeze({...shared,hairStyle:"manhuaBob",hairColor:"#9b8c80",eyeColor:"#635455",skinColor:"#f4e7e1"}),
 "manhua-noble":Object.freeze({...shared,hairStyle:"manhuaNoble",hairColor:"#8c8296",eyeColor:"#605262",skinColor:"#f5e7e3"})
});
const old=C.variant,oldMouth=C.mouthFrame;
C.variant=(id,s,renderer)=>{
 const hair=s.hairStyle==="manhuaBob"?C.manhuaBob:s.hairStyle==="manhuaNoble"?C.manhuaNoble:null;
 if(hair&&id.startsWith("hair-")){
   const art=hair(s,id);
   if(art!=null)return art;
 }
 if(s.faceStyle==="manhua"){
   const art=C.manhuaFace(s,id);
   if(art!=null)return art;
 }
 return old(id,s,renderer);
};
C.mouthFrame=(s,frame,active=true)=>s.faceStyle==="manhua"&&C.manhuaMouthFrame
   ?C.manhuaMouthFrame(s,frame,active):oldMouth(s,frame,active);
})(globalThis.SVGCharacter);
