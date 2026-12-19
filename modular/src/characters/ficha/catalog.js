(function(C){
"use strict";
// Each module supplies the ink of one real part of the frontal drawing.
// Renderers for future poses can register their own independently traced parts.
const frontParts=new Map();
C.sheetFrontParts=frontParts;
C.isSheetFront=s=>s.characterPreset==="ficha-frente";
const priorVariant=C.variant, priorBounds=C.canvasBounds;
C.canvasBounds=(s,extended)=>C.isSheetFront(s)?{x:0,y:0,w:543,h:724}:priorBounds(s,extended);
C.variant=(id,s,renderer)=>{
 if(!C.isSheetFront(s))return priorVariant(id,s,renderer);
 const tones=frontParts.get(id);
 if(!tones)return "";
 return '<g style="mix-blend-mode:darken">'+tones.map(([color,d])=>
   '<path fill-rule="evenodd" fill="'+color+'" d="'+d+'"/>'
 ).join("")+'</g>';
};
})(globalThis.SVGCharacter);
