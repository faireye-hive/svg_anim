(function(C){
"use strict";
const d=C.userProfileData,ink="#202027";
const path=(v,fill=ink)=>'<path d="'+v+'" fill="'+fill+'"/>';
const line=(v,w=2)=>'<path d="'+v+'" fill="none" stroke="'+ink+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const pieces=ids=>ids.map(i=>path(d.paths[i])).join("");
const group=(body,t)=>'<g transform="'+t+'">'+body+'</g>';
// The supplied drawing faces left. Mirror the complete assembly for the other side.
function place(s,body){
 if(!body)return "";
 const {sx,sy}=C.profileMetrics(s);
 let out=group(body,"translate(16 12) scale(.64)");
 out=group(out,"translate(204 22) scale("+sx+" "+sy+") translate(-204 -22)");
 if(s.headYaw>0)out=group(out,"translate(408 0) scale(-1 1)");
 if(s.headTilt)out=group(out,"rotate("+s.headTilt+" 204 "+C.profileMetrics(s).chin+")");
 return out;
}
const warped=new Map();
function warp(v,s){
 const {jaw}=C.profileMetrics(s);
 if(!jaw&&s.noseStyle==="original"&&s.mouthStyle==="original")return v;
 const key=jaw+"|"+s.noseStyle+"|"+s.mouthStyle+"|"+v;
 if(warped.has(key))return warped.get(key);
 const nose={small:7,simple:9,delicate:6,button:3,straight:0,strong:-7,broad:-5,aquiline:-8}[s.noseStyle]||0;
 const lip={thin:2,full:-3,cupid:-2,parted:-2,petite:3,wide:-2,smirk:-2}[s.mouthStyle]||0;
 const cmds=C.vectorGeometry.parse(v);
 for(const c of cmds)for(const p of c.points){
   const near=Math.max(0,Math.min(1,(145-p.x)/25));
   const nw=Math.max(0,1-Math.abs(p.y-367)/57)*near;
   const lw=Math.max(0,1-Math.abs(p.y-435)/24)*near;
   // Only change the lower/mandibular area; leave the user's nose, eye,
   // and lips on the same registration.
   const depth=Math.max(0,Math.min(1,(p.y-366)/106))*Math.max(0,Math.min(1,(p.x-124)/96));
   p.x+=nose*nw+lip*lw+jaw*depth/.64;
 }
 const result=C.vectorGeometry.serialize(cmds);
 if(warped.size>100)warped.clear();warped.set(key,result);return result;
}
// Keep the source helix and lobe, but rotate them with the shared head rig.
C.profileEarArt=pieces([16,21,23,24]);
function face(s){return path(warp(d.faceFill,s),s.skinColor)+path(warp(d.faceRibbon,s));}
const previous=C.variant;
C.variant=(id,s,origin)=>{
 const angle=Math.abs(s.headYaw||0);
 if(id.startsWith("hair-")&&angle>35){
   const raw=previous(id,s,origin);
   const t=Math.min(1,(angle-35)/25),k=1+.14*t*t*(3-2*t);
   return raw?group(raw,"translate(204 0) scale("+k+" 1) translate(-204 0)"):"";
 }
 // At full profile preserve the supplied pen outline, not a second drawing
 // of the entire face. Both silhouettes have matching anatomical landmarks.
 // Only the final ink detail blends; eyes/ears/mouth never swap renderers.
 if(id==="face"&&angle>82){
   const v=Math.min(1,(angle-82)/8),w=v*v*(3-2*v),trace=place(s,face(s));
   if(w>=1)return trace;
   // Opaque skin in the outgoing contour is important: two transparent
   // fills would let the rear hair show through during the blend.
   return previous(id,s,origin)+'<g opacity="'+w+'">'+trace+'</g>';
 }
 return previous(id,s,origin);
};
C.userProfileAnchors=s=>{
 return {back:C.profilePoint(s,386.8,456.6),front:C.profilePoint(s,222.7,481.5)};
};
// The original SVG is also available as an editor reference.
const original='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="white"/>'+
 group(d.paths.map(v=>path(v,"#000")).join(""),"translate(16 12) scale(.64)")+'</svg>';
C.referenceViews.user="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(original);
})(globalThis.SVGCharacter);
