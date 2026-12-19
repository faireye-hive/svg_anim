(function(C){
"use strict";
const d=C.userProfileData,ink="#202027";
const path=(v,fill=ink)=>'<path d="'+v+'" fill="'+fill+'"/>';
const pieces=ids=>ids.map(i=>path(d.paths[i])).join("");
const group=(body,t)=>'<g transform="'+t+'">'+body+'</g>';
// Keep the source helix and lobe, but rotate them with the shared head rig.
C.profileEarArt=pieces([16,21,23,24]);
const previous=C.variant;
C.variant=(id,s,origin)=>{
 const angle=Math.abs(s.headYaw||0);
 if(id.startsWith("hair-")&&angle>35){
   const raw=previous(id,s,origin);
   const t=Math.min(1,(angle-35)/25),k=1+.14*t*t*(3-2*t);
   return raw?group(raw,"translate(204 0) scale("+k+" 1) translate(-204 0)"):"";
 }
 return previous(id,s,origin);
};
// The original SVG is also available as an editor reference.
const original='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="white"/>'+
 group(d.paths.map(v=>path(v,"#000")).join(""),"translate(16 12) scale(.64)")+'</svg>';
C.referenceViews.user="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(original);
})(globalThis.SVGCharacter);
