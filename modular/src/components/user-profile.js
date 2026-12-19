(function(C){
"use strict";
const d=C.userProfileData,ink="#202027";
const path=(v,fill=ink)=>'<path d="'+v+'" fill="'+fill+'"/>';
const line=(v,w=2)=>'<path d="'+v+'" fill="none" stroke="'+ink+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const pieces=ids=>ids.map(i=>path(d.paths[i])).join("");
const group=(body,t)=>'<g transform="'+t+'">'+body+'</g>';
const sizes={original:[1,1],oval:[.98,1.015],angular:[1.025,1.015],round:[1.035,.97],heart:[.97,1],square:[1.045,1.015],diamond:[.98,1.025],long:[.98,1.045],soft:[1.015,.98]};
const amount=s=>.94+.06*Math.max(0,Math.min(1,(Math.abs(s.headYaw)-60)/30));
// The supplied drawing faces left. Mirror the complete assembly for the other side.
function place(s,body,head=true){
 if(!body)return "";
 const [sx,sy]=sizes[s.faceStyle]||sizes.original,k=amount(s);
 let out=group(body,"translate(16 12) scale(.64)");
 out=group(out,"translate(204 22) scale("+(sx*k)+" "+sy+") translate(-204 -22)");
 if(s.headYaw>0)out=group(out,"translate(408 0) scale(-1 1)");
 if(head&&s.headTilt)out=group(out,"rotate("+s.headTilt+" 204 352)");
 return out;
}
const warped=new Map();
function warp(v,s){
 if(s.noseStyle==="original"&&s.mouthStyle==="original")return v;
 const key=s.noseStyle+"|"+s.mouthStyle+"|"+v;
 if(warped.has(key))return warped.get(key);
 const nose={small:7,simple:9,delicate:6,button:3,straight:0,strong:-7,broad:-5,aquiline:-8}[s.noseStyle]||0;
 const lip={thin:2,full:-3,cupid:-2,parted:-2,petite:3,wide:-2,smirk:-2}[s.mouthStyle]||0;
 const cmds=C.vectorGeometry.parse(v);
 for(const c of cmds)for(const p of c.points){
   const near=Math.max(0,Math.min(1,(145-p.x)/25));
   const nw=Math.max(0,1-Math.abs(p.y-367)/57)*near;
   const lw=Math.max(0,1-Math.abs(p.y-435)/24)*near;
   p.x+=nose*nw+lip*lw;
 }
 const result=C.vectorGeometry.serialize(cmds);
 if(warped.size>100)warped.clear();warped.set(key,result);return result;
}
function eyes(s){
 if(s.eyesClosed)return line("M132 286 Q162 310 229 285",4)+line("M144 293 l-7 5 M155 298 l-5 5",2.3);
 const scale={original:1,almond:1,wide:1.09,narrow:.82,sharp:.88}[s.eyeStyle]||1;
 const dx={left:-3,right:3}[s.gaze]||0,dy={up:-3,down:3}[s.gaze]||0;
 const white=path("M133 285 Q149 263 177 269 Q204 270 230 286 Q202 319 151 328 Q147 301 133 285Z","#fffdf9");
 const tint='<ellipse cx="'+(160+dx)+'" cy="'+(301+dy)+'" rx="10" ry="24" fill="'+s.eyeColor+'" opacity=".23"/>';
 const iris=dx||dy?'<ellipse cx="160" cy="301" rx="11" ry="25" fill="#fffdf9"/>'+
   '<ellipse cx="'+(160+dx)+'" cy="'+(301+dy)+'" rx="9" ry="24" fill="'+s.eyeColor+'" stroke="'+ink+'" stroke-width="2"/>'+
   '<ellipse cx="'+(160+dx)+'" cy="'+(300+dy)+'" rx="3.5" ry="12" fill="'+ink+'"/>'+
   '<ellipse cx="'+(157+dx)+'" cy="'+(290+dy)+'" rx="3" ry="4" fill="white"/>':"";
 const lid=dx||dy?path(d.eyeRim)+iris+pieces([14,15,18,19,25]):pieces([17,14,15,18,19,20,25]);
 return group(white+tint+lid,"translate(180 300) scale(1 "+scale+") translate(-180 -300)");
}
function brows(s){
 const tilt={sad:-3,happy:3,angry:8,surprised:-3,shy:-2,fear:-5,crying:-4}[s.expression]||0;
 const w={thin:.72,short:.75,thick:1.35,bushy:1.45,straight:.9,arched:1.1}[s.browStyle]||1;
 const length=s.browStyle==="short"?.78:1;
 return group(pieces([12,13]),"rotate("+tilt+" 185 225) translate(185 225) scale("+length+" "+w+") translate(-185 -225)");
}
function mouth(s,frame,active){
 const original=s.mouthStyle==="original"&&["neutral","sad","shy","crying"].includes(s.expression)&&!active;
 if(original)return pieces([1]);
 const open=active?Math.max(0,frame?.open||0)*1.8:
   s.expression==="surprised"?14:s.expression==="happy"||["smile","grin","fanged"].includes(s.mouthStyle)?10:0;
 const w=({petite:16,thin:22,full:27,wide:38,smile:35,grin:39,mature:30}[s.mouthStyle]||25)*(active?(frame?.width||1):1);
 const lift=s.expression==="happy"||["smile","grin","smirk"].includes(s.mouthStyle)?-5:s.expression==="sad"?3:0;
 const x=108,y=431;
 if(open<2)return line("M"+x+" "+y+" Q"+(x+w*.48)+" "+(y-2)+" "+(x+w)+" "+(y+lift),2.5);
 const edge="M"+x+" "+y+" Q"+(x+w*.5)+" "+(y-open*.45)+" "+(x+w)+" "+(y+lift)+
   " Q"+(x+w*.62)+" "+(y+open)+" "+x+" "+(y+4)+"Z";
 const teeth=(active?(frame?.teeth||0):.8)>.2?
   path("M"+(x+2)+" "+y+" Q"+(x+w*.5)+" "+(y-open*.38)+" "+(x+w-2)+" "+(y+lift)+
     " Q"+(x+w*.5)+" "+(y+open*.18)+" "+(x+2)+" "+(y+2)+"Z","#fffdf9"):"";
 return path(edge,"#514148")+teeth+line(edge,1.8);
}
function neck(s){
 const ext=line("M180 695 C132 718 48 722 -25 740 M467.2 663.2 C504 706 575 708 625 712",3);
 return path(d.bodyFill,s.skinColor)+ext+path(d.neckRibbon)+pieces([2,44,48,54]);
}
function face(s){return path(warp(d.faceFill,s),s.skinColor)+path(warp(d.faceRibbon,s));}
function features(id,s){
 switch(id){
 case "face":return place(s,face(s));
 case "face-detail":case "ears":case "ear-detail":case "eye-detail":case "eye-white":
 case "brow-detail":case "nose-detail":case "mouth-detail":case "neck-detail":case "turned-neck":return "";
 case "neck":return C.bodyCanvas(s)?null:place(s,neck(s),false);
 case "turned-ear":return place(s,pieces([16,21,23,24]));
 case "eyes":return place(s,eyes(s));
 case "eyebrows":return place(s,brows(s));
 case "nose":return place(s,pieces([33,34,35]));
 case "mouth":return place(s,mouth(s,C.mouthPoses?.[s.viseme],s.viseme!=="rest"));
 case "expression-effects":return "";
 default:return null;
 }
}
const previous=C.variant,oldFrame=C.mouthFrame;
C.variant=(id,s,origin)=>{
 const angle=Math.abs(s.headYaw||0);
 if(id.startsWith("hair-")&&angle>35){
   const raw=previous(id,s,origin);
   const t=Math.min(1,(angle-35)/25),k=1+.14*t*t*(3-2*t);
   return raw?group(raw,"translate(204 0) scale("+k+" 1) translate(-204 0)"):"";
 }
 if(angle<60)return previous(id,s,origin);
 const out=features(id,s);
 return out===null?previous(id,s,origin):out;
};
C.mouthFrame=(s,frame,active=true)=>Math.abs(s.headYaw||0)>=60?
 place(s,mouth(s,frame,active)):oldFrame(s,frame,active);
C.userProfileAnchors=s=>{
 const k=amount(s),x=v=>204+(392-.64*v-204)*k,y=v=>12+.64*v;
 return {back:[x(386.8),y(456.6)],front:[x(222.7),y(481.5)]};
};
// The original SVG is also available as an editor reference.
const original='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="white"/>'+
 group(d.paths.map(v=>path(v,"#000")).join(""),"translate(16 12) scale(.64)")+'</svg>';
C.referenceViews.user="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(original);
})(globalThis.SVGCharacter);
