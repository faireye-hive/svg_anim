(function(C){
"use strict";
// A set of anatomical control points for front, three-quarter and profile.
// Corresponding cubic points are interpolated as the head rotates.
const ink="#202027",cx=204;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const fmt=n=>Math.round(n*100)/100;
const path=(d,fill="none",width=1.7,opacity=1)=>`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
const paint=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
const chins={original:352,oval:357,angular:357,round:344,heart:354,square:358,diamond:365,long:377,soft:348};
const mass={original:0,oval:-3,angular:4,round:5,heart:-8,square:10,diamond:-4,long:-4,soft:-2};
// Landmarks follow the cranial mass, brow, nose, lips, chin and mandibular angle.
// Corresponding cubic segments keep the silhouette continuous through the turn.
const front=[
 [204,22],[263,22,312,70,318,143],[322,165,322,186,319,199],
 [318,210,316,220,312,230],[309,241,306,250,303,258],
 [300,267,298,273,295,280],[292,286,288,292,284,297],
 [276,308,265,319,251,328],[234,340,215,348,204,352],
 [182,340,149,320,124,291],[107,273,98,242,91,215],
 [83,183,77,139,80,105],[91,49,139,22,204,22]
];
// The traced drawing is in a different coordinate system. Register its crown
// and chin to the frontal model once. Yaw changes depth, not head height.
const sixty=C.userProfileData.sixty;
const widths={oval:.98,angular:1.025,round:1.035,heart:.97,square:1.045,diamond:.98,long:.98,soft:1.015};
function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function profileMetrics(s){
 const art=C.faceTurnStyles?.[s.faceStyle];
 const chin=art?.chin??chins[s.faceStyle]??352;
 const width=art?.skullWidth??widths[s.faceStyle]??1;
 return {chin,jaw:art?.jaw||0,width,
  sx:width*.94,sy:(chin-22)/(335-22)};
}
function pose(s){
 const yaw=Math.abs(s.headYaw||0);
 // Keep frontal and shallow poses, ease into the user-approved profile
 // (the old drawing at 60°), and never render the over-rotated old 90°.
 const angle=yaw<=30?yaw:yaw-(yaw-30)**2/120,t=angle/90;
 const sign=s.headYaw<0?-1:1,metrics=profileMetrics(s);
 return {angle,t,hairTurn:yaw/90,sign,tilt:s.headTilt||0,chin:metrics.chin,shape:metrics.jaw||mass[s.faceStyle]||0,metrics,face:s.faceStyle,nose:s.noseStyle,mouth:s.mouthStyle};
}
// Canonical right-facing stage coordinates; the profile renderer uses the
// same registration for face, features, and both endpoints of the neck.
function projectProfile(x,y,m){
 return [cx+(392-.64*x-cx)*m.sx,22+(12+.64*y-22)*m.sy];
}
function poseMix(p){return Math.sin(p.angle*Math.PI/180);}
function morph(p){
 const t=poseMix(p),m=p.metrics,nose=({simple:-4,small:-3,delicate:-2,strong:4,broad:3,aquiline:5})[p.nose]||0;
 return front.map((seg,i)=>seg.map((v,j)=>{
   const X=seg[j-j%2],Y=seg[j-j%2+1];
   const tx=sixty[i][j-j%2],ty=sixty[i][j-j%2+1];
   if(j%2) return fmt(mix(v+(p.chin-352)*smooth(215,352,Y),22+(ty-22)*m.sy,t));
   const jaw=p.shape*smooth(211,270,Y)*(1-smooth(312,352,Y))*Math.sign(X-cx);
   const source=cx+(v-cx)*m.width+jaw;
   const target=cx+(tx-cx)*m.sx/.94+
    nose*Math.max(0,1-Math.abs(ty-237)/33)*smooth(295,332,tx)
    -m.jaw*smooth(248,320,ty)*(1-smooth(241,300,tx));
   return fmt(mix(source,target,t));
 }));
}
// The exposed neck must meet the *currently drawn* mandible, not an
// independently translated profile anchor. Push the fills just behind the
// outline to avoid a slit without adding an inked diagonal through the neck.
C.turnedNeckTop=(s,width,frontBackY,frontFrontY)=>{
 const p=pose(s),g=morph(p),k=smooth(0,55,p.angle);
 const back=g[10],front=g[9];
 return {back:[mix(cx-width,back[4]+.4,k),mix(frontBackY,back[5]-2,k)],
         front:[mix(cx+width,front[4]-.4,k),mix(frontFrontY,front[5]-2,k)]};
};
function cubic(seg){return " C"+seg.join(" ");}
function orientation(markup,p){
 if(!markup)return "";
 let body=p.sign<0?`<g transform="translate(408 0) scale(-1 1)">${markup}</g>`:markup;
 if(p.tilt)body=`<g transform="rotate(${p.tilt} 204 ${p.chin})">${body}</g>`;
 return body;
}
function tiltOnly(markup,p){return p.tilt&&markup?`<g transform="rotate(${p.tilt} 204 ${p.chin})">${markup}</g>`:markup;}
function head(s,p){
 const g=morph(p),d="M"+g[0].join(" ")+g.slice(1).map(cubic).join("")+"Z";
 const frontLine="M"+g[0].join(" ")+g.slice(1,10).map(cubic).join("");
 const join="M"+g[9].slice(4).join(" ")+cubic(g[10]);
 const back="M"+g[10].slice(4).join(" ")+g.slice(11).map(cubic).join("");
 // In a turned view the jaw meets the neck under the ear. The hidden
 // connection across the cheek closes the fill without drawing a diagonal.
 return paint(d,s.skinColor)+path(frontLine,"none",3.1)
  +path(join,"none",3.1,1-smooth(.32,.65,p.t))+path(back,"none",3.1);
}
function faceDetail(s,p){
 const u=Math.sin(p.angle*Math.PI/180),dy=(p.chin-352)*.55;
 const x=mix(113,160,u);
 return paint("M"+x+" 243 Q"+(x+14)+" 271 "+(x+52)+" "+(302+dy)+" Q"+(x+19)+" "+(287+dy)+" "+x+" 258Z",C.shade(s.skinColor,-.18),.24*u)
 +path("M"+(x+9)+" 251 Q"+(x+15)+" 266 "+(x+26)+" 277","none",1,.22*u);
}
function earAnchor(p){
 const ref=projectProfile(334,350,p.metrics),t=poseMix(p);
 return [mix(91,ref[0],t),mix(218,ref[1],t)];
}
function nearEar(s,p){
 const u=Math.sin(p.angle*Math.PI/180);
 const m=p.metrics,t=poseMix(p);
 const [ex,ey]=earAnchor(p),type=s.earStyle;
 const size={original:1,small:.8,pointed:1.08,rounded:1.1,attached:.92,prominent:1.18,elongated:1.15}[type]||1;
 if(type==="original"&&C.profileEarArt){
   // A single ear drawing turns from thin silhouette to a full pinna.
   // The user's trace is left-facing. Scale into the canonical right view.
   const sx=mix(.32,.64*m.sx,t),sy=mix(.42,.64*m.sy,t);
   return '<g transform="translate('+fmt(ex)+' '+fmt(ey)+') scale('+fmt(-sx)+' '+fmt(sy)+') translate(-334 -350)">'+C.profileEarArt+'</g>';
 }
 const outer=type==="pointed"?"M12 -27 Q-3 -35 -33 -48 Q-28 -8 -17 13 Q-4 36 9 32 Q20 25 18 10Z":
 "M12 -27 C0 -40 -17 -35 -23 -22 C-30 -7 -24 14 -14 27 Q-4 39 9 32 Q19 27 18 11 Q9 4 13 -10Z";
 const turn=1+.48*smooth(.2,.67,p.t);
 return '<g transform="translate('+fmt(ex)+' '+fmt(ey)+') scale('+fmt(size*turn)+' '+fmt(size*turn*(1+.06*u))+')">'
 +path(outer,s.skinColor,2.3)+paint("M-15 -13 Q-22 2 -10 16 Q-3 20 2 16 Q-7 6 3 -8 Q-7 -17 -15 -13Z",C.shade(s.skinColor,-.24),.5)
 +path("M5 -24 C-9 -33 -19 -20 -18 -7 Q-16 10 -5 18 M5 -12 Q-7 -19 -10 -6 Q-12 3 -2 8 M3 13 Q11 22 3 27","none",1.4)+"</g>";
}
// Near-side scalp sits over the skin and behind the pinna. It closes the
// false shaved patch without painting over the helix or changing the silhouette.
const templeLocks={
 long:[
  "M-112 -111 C-96 -144 -23 -145 70 -124 C59 -108 54 -90 50 -75 C47 -58 40 -46 28 -37 C20 -32 4 -43 -12 -35 C-29 -28 -31 -7 -34 14 Q-44 42 -69 52 C-63 30 -70 17 -84 5 C-106 -13 -106 -54 -112 -111Z",
  "M-77 -72 C-53 -89 -23 -90 8 -84 M-52 -8 Q-45 -32 -29 -44"],
 himeLayers:[
  "M-112 -117 C-79 -133 -20 -131 52 -111 C45 -87 48 -67 43 -46 Q41 -30 33 -20 Q10 -40 -10 -34 Q-35 -28 -31 0 L-29 26 Q-49 30 -70 29 C-67 12 -67 -11 -76 -33 Q-90 -72 -112 -117Z",
  "M-54 -75 Q-53 -42 -41 -21 M-67 -5 L-63 20"],
 tideLob:[
  "M-112 -111 C-86 -148 -33 -124 62 -126 C49 -112 34 -81 27 -66 C24 -52 28 -43 20 -29 Q5 -43 -10 -34 C-35 -24 -32 4 -32 13 C-32 41 -53 49 -75 51 Q-63 23 -67 10 C-69 -12 -87 -24 -82 -52 Q-80 -73 -112 -111Z",
  "M-54 -72 Q-40 -90 -14 -100 M-52 -15 C-46 4 -55 28 -67 39"]
};
function templeHair(s,p){
 if(!Object.hasOwn(templeLocks,s.hairStyle)||p.angle<=23)return "";
 const [x,y]=earAnchor(p),t=smooth(23,63,p.angle),[silhouette,flow]=templeLocks[s.hairStyle];
 const color=C.shade(s.hairColor,s.hairStyle==="long"?-.16:0);
 return '<g transform="translate('+fmt(x-9*(1-t))+' '+fmt(y)+') scale('+fmt(.59+.41*t)+' 1)" opacity="'+fmt(smooth(23,46,p.angle))+'">'
  +paint(silhouette,color)+path(flow,"none",.9,.5).replace('stroke="'+ink+'"','stroke="'+C.shade(color,-.36)+'"')+'</g>';
}
// Measure the actual forehead/cheek edge at screen height, not a fixed
// x-coordinate: a narrower jaw or larger eye must not put ink outside skin.
function faceEdgeAt(p,y){
 const g=morph(p);
 let x=-Infinity;
 for(let i=1;i<=5;i++){
   const [x0,y0]=g[i-1].slice(-2),[a,b,c,d,e,f]=g[i];
   if(y<y0||y>f)continue;
   const at=(u,v,w,z,t)=>u*(1-t)**3+3*v*t*(1-t)**2+3*w*t*t*(1-t)+z*t**3;
   let lo=0,hi=1;
   for(let j=0;j<12;j++){const t=(lo+hi)/2;if(at(y0,b,d,f,t)<y)lo=t;else hi=t;}
   x=Math.max(x,at(x0,a,c,e,(lo+hi)/2));
 }
 return x===-Infinity?cx:x;
}
function eyeLayout(p,i){
 const q=poseMix(p),m=p.metrics,ref=projectProfile(181,298,m);
 const rad=p.angle*Math.PI/180;
 if(i){
   // Far eye: wrap the orbit back around the bridge as its visible corner
   // narrows. Reserve margin for the lashes and eyebrow, not just the iris.
   const hiding=smooth(44,55,p.angle);
   const sy=1-.36*q-.24*hiding,y=204+(ref[1]-204-8)*q;
   const sx=Math.max(.07,Math.cos(rad)-.59*q-.10*hiding);
   const edge=Math.min(faceEdgeAt(p,y-33*sy),faceEdgeAt(p,y+20*sy),faceEdgeAt(p,y-65));
   const orbit=cx+57*Math.cos(rad)+53*q;
   return {x:Math.min(orbit,edge-44*sx-3),y,sx,sy,opacity:1-smooth(48,55,p.angle)};
 }
 return {x:mix(145,ref[0],q),y:mix(204,ref[1],q),sx:mix(1,.84,q),sy:mix(1,1.05,q),opacity:1};
}
function eyeTransform(markup,p,i){
 const e=eyeLayout(p,i),x=i?261:145;
 if(e.opacity<=0||e.sx<=.005)return "";
 return '<g opacity="'+fmt(e.opacity)+'" transform="translate('+fmt(e.x)+' '+fmt(e.y)+') scale('+fmt(e.sx)+' '+fmt(e.sy)+') translate(-'+x+' -204)">'+markup+'</g>';
}
function eyes(s,p){
 // Near and far eyes use the *same* pen style as the frontal rig.
 // Change the eyelid and iris geometrically; never superpose two pupils.
 const q=poseMix(p),near=eyeTransform(C.renderPerspectiveEye(s,0,q,p.sign),p,0);
 const far=eyeLayout(p,1);
 return near+(far.opacity>0?eyeTransform(C.renderPerspectiveEye(s,1,q*.65,p.sign),p,1):"");
}
const browWidths={original:3.7,thin:1.7,thick:6,straight:3.7,arched:3.4,angled:5,soft:2.7,bushy:7,short:3.8};
function brows(s,p){
 const look={sad:[6,-10],happy:[-5,-4],angry:[-9,12],neutral:[0,0],surprised:[-11,-10],shy:[4,-5],fear:[-4,-12],crying:[7,-12]}[s.expression]||[0,0];
 const w=browWidths[s.browStyle]||3.7,arch=s.browStyle==="arched"?-7:s.browStyle==="straight"?2:-3;
 const hair=s.browStyle==="original"?"#333333":C.shade(s.hairColor,-.48);
 let result="";
 for(let i=0;i<2;i++){
   const e=eyeLayout(p,i);if(!e.opacity)continue;
   const x=e.x,y=e.y-41-10*smooth(.35,.67,p.t),sign=i?-1:1;
   const a=s.browStyle==="short"?25:36;
   const d=`M-${a} ${look[0]} C-${a*.4} ${-13+arch},${a*.4} ${-8+arch},${a} ${look[1]} C${a*.4} ${-8+arch+w},-${a*.4} ${-13+arch+w},-${a} ${look[0]}Z`;
   result+=`<g opacity="${fmt(e.opacity)}" transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(e.sx*sign)} 1)">${path(d,hair,.85)}</g>`;
 }
 return result;
}
function nose(s,p,orig){
 const u=Math.sin(p.angle*Math.PI/180),q=poseMix(p),ref=projectProfile(75,348,p.metrics);
 const x=mix(204,ref[0],q),y=mix(266+(p.chin-352)*.24,ref[1],q);
 const t=smooth(.08,.34,p.t),profile=smooth(.48,.67,p.t);
 const w=({original:11,small:8,simple:5,straight:10,strong:14,button:10,broad:15,aquiline:12,delicate:7})[s.noseStyle]||10;
 const h=["strong","aquiline"].includes(s.noseStyle)?33:["small","simple"].includes(s.noseStyle)?18:26;
 const root=x-9-13*u;
 const detail=paint('M'+root+' '+(y-h)+' Q'+(root-3)+' '+(y-9)+' '+(x-10)+' '+(y+3)+' Q'+(x-16)+' '+(y+7)+' '+root+' '+(y-h)+'Z',C.shade(s.skinColor,-.23),.32)
 +path('M'+root+' '+(y-h)+' Q'+(root-2)+' '+(y-11)+' '+(x-4)+' '+(y-3),"none",1.5,(1-profile)*.78)
 +path('M'+(x-17)+' '+(y+5)+' Q'+(x-12)+' '+(y+1)+' '+(x-8)+' '+(y+5),"none",1.5,.85);
 return '<g opacity="'+fmt(1-t)+'" transform="translate('+fmt(94*u)+' 0)">'+orig+'</g><g opacity="'+fmt(t)+'">'+detail+'</g>';
}
function mouthAnchor(p){
 const q=poseMix(p),[x,y]=projectProfile(108,431,p.metrics);
 return [mix(204,x,q),mix(304+(p.chin-352)*.5,y,q)];
}
function mouthPlacement(markup,p){
 const u=Math.sin(p.angle*Math.PI/180),[x,y]=mouthAnchor(p);
 return '<g transform="translate('+fmt(x-11*u)+' '+fmt(y)+') scale('+fmt(1-.49*u)+' 1) translate(-204 -304)">'+markup+'</g>';
}
function turnedMouth(s,p,markup){
 return mouthPlacement(markup,p);
}
function effects(s,p){
 const e=eyeLayout(p,0),f=eyeLayout(p,1);
 if(["happy","shy","crying"].includes(s.expression)){
   let out=`<ellipse cx="${fmt(e.x-3)}" cy="${fmt(e.y+36)}" rx="${fmt(17*e.sx)}" ry="7" fill="url(#cheekHatch)" opacity=".52"/>`;
   if(f.opacity>.1)out+=`<ellipse cx="${fmt(f.x)}" cy="${fmt(f.y+36)}" rx="${fmt(14*f.sx)}" ry="7" fill="url(#cheekHatch)" opacity="${fmt(.52*f.opacity)}"/>`;
   if(s.expression==="crying"&&!s.eyesClosed)out+=path(`M${e.x-13} ${e.y+12} Q${e.x-10} ${e.y+24} ${e.x-17} ${e.y+40} Q${e.x-20} ${e.y+48} ${e.x-11} ${e.y+43} Q${e.x-5} ${e.y+29} ${e.x-13} ${e.y+12}Z`,"#fff",1.1);
   return out;
 }
 return "";
}
// Side silhouettes retain the main design vocabulary (length, fringe, tied
// sections, curls and swept crown). Existing frontal layers are used in
// near-front views, with a separately drawn scalp to cover projected temples.
function hairColors(s){return {base:s.hairColor,dark:C.shade(s.hairColor,-.31),light:C.shade(s.hairColor,.25),line:C.shade(s.hairColor,-.49)};}
function shadeDef(s){
 const c=hairColors(s);
 return `<defs><linearGradient id="turn-hair-grad" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${c.light}"/><stop offset=".5" stop-color="${c.base}"/><stop offset="1" stop-color="${c.dark}"/></linearGradient></defs>`;
}
function lock(d,guide,s,w=2){
 const c=hairColors(s);
 return path(d,"url(#turn-hair-grad)",w)+path(guide,"none",.95,.64)+`<g transform="translate(2 -2)">${path(guide,"none",.8,.47).replace('stroke="'+ink+'"','stroke="'+c.light+'"')}</g>`;
}
function scalp(s,p){
 const d=`M${mix(75,60,p.t)} 193 C${mix(48,48,p.t)} 136 53 85 93 45 C134 4 209 -3 264 20 Q${mix(346,312,p.t)} 48 ${mix(343,309,p.t)} 126
 Q${mix(332,303,p.t)} 154 ${mix(321,294,p.t)} 174 Q${mix(303,281,p.t)} 136 ${mix(272,258,p.t)} 120
 Q${mix(205,213,p.t)} 111 ${mix(132,177,p.t)} 160 Q${mix(105,152,p.t)} 183 ${mix(100,147,p.t)} 214 Q87 219 ${mix(75,60,p.t)} 193Z`;
 return path(d,"url(#turn-hair-grad)",2.8);
}
function longBack(s,p){
 const id=s.hairStyle;
 const c=hairColors(s);
 const lengths={long:423,asymmetricWaves:416,bangs:419,wavy:426,curls:375,bob:320,mullet:342,braid:337,pigtails:407,ponytail:410,short:269,curtains:260};
 const tail=["ponytail","pigtails","braid"].includes(id),bun=id==="bun",length=lengths[id];
 let out=shadeDef(s);
 if(bun)out+=lock("M99 68 Q43 70 47 119 Q54 160 101 148 Q132 126 126 88Z","M66 92 Q87 74 109 94 M63 110 Q80 140 108 126",s);
 if(length){
   const y=length;
   const curly=["wavy","curls","asymmetricWaves"].includes(id);
   const d=curly?`M119 88 C73 102 45 153 55 209 Q66 244 41 278 Q23 308 53 342 Q77 363 48 ${y-24} Q89 ${y+9} 120 ${y-15} Q139 ${y-39} 129 ${y-71} Q150 ${y-105} 141 255 C170 219 233 177 251 118Z`:`M114 82 C63 102 46 148 56 215 Q68 272 39 ${y-36} Q27 ${y-8} 57 ${y} Q90 ${y+8} 126 ${y-12} Q153 ${y-54} 155 278 Q197 228 239 144Z`;
   out+=lock(d,`M91 163 Q68 220 82 ${Math.min(278,y-45)} Q91 ${Math.min(325,y-23)} 61 ${y-20} M111 219 Q123 ${Math.min(286,y-24)} 104 ${y-24}`,s,2.6);
   if(y>340&&!tail){
     const second=curly?`M101 180 Q69 221 91 258 Q106 287 77 319 Q55 348 85 ${y-8} Q116 ${y+2} 128 ${y-27} Q100 ${y-23} 101 ${y-63} Q134 302 122 271 Q98 237 101 180Z`:`M109 170 Q82 223 105 264 Q125 310 86 ${y-9} Q126 ${y+1} 146 ${y-30} Q173 287 155 247 Q144 207 157 171Z`;
     out+=lock(second,`M123 198 Q99 246 119 280 Q140 318 109 ${y-20}`,s,1.35);
   }
   if(id==="braid"){
     let plait="";
     for(let i=0;i<7;i++){
       const y=160+i*32,x=81+Math.sin(i*.7)*7;
       plait+=lock(`M${x} ${y} Q${x-24} ${y+9} ${x-15} ${y+25} Q${x+3} ${y+30} ${x+11} ${y+12}Z`,`M${x-15} ${y+10} Q${x-5} ${y+11} ${x+2} ${y+19}`,s,1.25)
       +lock(`M${x+11} ${y+12} Q${x+27} ${y+26} ${x+11} ${y+41} Q${x-5} ${y+37} ${x-15} ${y+25}Z`,`M${x+15} ${y+24} Q${x+4} ${y+24} ${x-5} ${y+32}`,s,1.25);
     }
     const sway=s.hairMotion?`<animateTransform attributeName="transform" type="rotate" values="0 81 160;2 81 160;0 81 160;-2 81 160;0 81 160" dur="5.2s" repeatCount="indefinite"/>`:"";
     out+=`<g>${sway}${plait}${path("M67 391 Q83 386 98 392 L95 401 H69Z","#51444d",1.3)}${lock("M72 399 Q58 418 82 438 Q102 421 92 399Z","M81 404 Q80 420 84 430",s,1.35)}</g>`;
   }else if(tail){
     const tailShape=`M91 124 C40 123 27 175 43 211 Q62 255 38 294 Q17 336 51 ${y-18} Q91 ${y+9} 108 ${y-16} Q82 ${y-42} 105 ${y-97} Q128 251 106 211 Q91 171 103 142Z`;
     const anim=s.hairMotion?`<animateTransform attributeName="transform" type="rotate" values="0 91 130;2 91 130;0 91 130;-2 91 130;0 91 130" dur="5s" repeatCount="indefinite"/>`:"";
     out+=`<g>${anim}${lock(tailShape,`M78 144 Q48 179 66 224 Q90 271 64 309 Q50 348 78 ${y-20}`,s,2.4)}</g>`;
   }
 }
 return out;
}
function profileHair(s,p){
 const id=s.hairStyle,c=hairColors(s);
 let out=shadeDef(s);
 if(id==="long"){
   // Fill the narrow opening between the profile crown and the falling lock.
   // Outer visible strokes still come from the original two silhouettes.
   out+=paint("M65 156 C71 145 108 154 128 171 Q107 208 123 251 L117 294 Q97 282 86 263 Q64 233 65 204 Q61 186 65 156Z",c.dark);
 }
 out+=scalp(s,p);
 const spiky=["spiky","crop","mullet"].includes(id),slick=["swept","slick","undercut","ponytail","bun","braid","pigtails"].includes(id);
 const long=["long","wavy","bangs","bob","asymmetricWaves","curtains","curls","mullet"].includes(id);
 if(spiky){
   out+=lock("M65 170 Q47 117 65 91 L48 76 Q74 70 83 51 L74 25 Q112 34 133 18 L145 1 L164 18 Q200 -1 231 12 L259 0 L274 27 L307 21 L300 50 L331 73 L310 95 Q315 135 296 167 Q276 131 250 117 L233 147 L211 104 Q178 133 163 176 Q146 149 135 164 Q118 185 113 217 Q80 209 65 170Z","M89 80 Q130 44 160 26 M169 32 Q151 89 142 134 M214 28 Q252 49 273 92 M246 32 Q287 61 302 104",s,2.6);
 }else if(id==="curls"){
   const base="M65 185 Q43 166 51 137 Q35 103 62 82 Q52 46 87 39 Q102 7 141 19 Q160 -5 192 12 Q225 -3 252 20 Q287 13 303 46 Q339 58 322 91 Q340 119 307 137 Q320 169 289 179 Q278 153 255 149 Q223 151 210 126 Q178 166 152 154 Q130 184 111 214 Q81 221 65 185Z";
   out+=lock(base,"M84 91 Q65 62 105 51 Q126 58 115 79 M145 48 Q162 20 189 44 Q208 73 180 91 M232 49 Q273 25 289 64 Q299 90 266 101 M70 133 Q50 153 82 172 M122 146 Q148 107 176 128",s,2.6);
 }else if(slick){
   out+=lock("M66 190 C39 135 55 74 95 39 Q143 -3 206 9 Q261 2 296 42 Q332 82 308 125 L294 166 Q278 131 247 114 Q209 103 185 124 Q154 149 135 175 L122 210 Q80 221 66 190Z","M78 153 C104 78 187 37 271 47 M93 172 Q151 86 258 65 M132 163 Q198 100 282 91 M94 89 Q151 37 217 26",s,2.5);
 }else{
   out+=lock("M64 189 C39 144 50 78 95 37 Q149 -4 209 9 Q273 7 303 47 Q335 85 307 131 Q297 158 296 180 Q278 166 265 134 Q244 118 224 97 Q192 107 172 145 Q150 181 131 188 Q121 207 117 220 Q88 226 64 189Z","M77 164 C91 86 157 36 218 25 M103 184 Q134 97 219 62 M221 30 Q274 55 293 112",s,2.5);
 }
 if(!spiky&&id!=="curls"){
   const shine=slick?"M84 116 C117 58 176 26 244 31 Q196 40 152 69 Q111 98 84 116Z":"M77 126 C92 65 144 35 192 26 Q140 53 106 94 Q88 110 77 126Z";
   out+=paint(shine,c.light,.38);
   out+=path(slick?"M83 121 C112 69 191 30 251 34 M106 143 Q163 78 268 57 M134 156 Q198 100 282 87":"M86 134 Q116 57 193 29 M102 150 Q127 87 207 52 M229 32 Q273 48 294 89","none",.75,.62);
 }
 if(long){
   const len={long:423,asymmetricWaves:408,wavy:418,bangs:409,curls:357,bob:320,curtains:249,mullet:333}[id];
   const asym=id==="asymmetricWaves"&&p.sign>0;
   const d=asym?`M246 66 C209 72 167 115 157 170 C149 223 180 267 156 321 Q140 353 101 365 Q133 390 159 ${len-12} Q194 379 196 ${len-38} Q179 339 198 298 Q224 244 201 194 Q183 149 246 66Z`:`M151 104 C112 133 96 174 105 217 Q119 270 100 ${len-54} Q102 ${len-25} 81 ${len-9} Q120 ${len+4} 150 ${len-18} Q139 ${len-39} 134 ${len-65} Q137 265 119 221 Q105 167 151 104Z`;
   const strand=lock(d,`M${asym?225:160} ${asym?87:122} Q143 173 150 230 Q156 292 128 ${len-29}`,s,2.1);
   const anim=s.hairMotion?`<animateTransform attributeName="transform" type="rotate" values="0 160 120;1 160 120;0 160 120;-1 160 120;0 160 120" dur="5.3s" repeatCount="indefinite"/>`:"";
   out+=`<g>${anim}${strand}</g>`;
 }
 if(id==="bangs"||id==="crop"||(id==="asymmetricWaves"&&p.sign>0)){
   const asym=id==="asymmetricWaves"&&p.sign>0;
   out+=lock(asym?"M277 77 C228 55 192 90 180 128 C164 171 198 213 178 254 Q165 284 150 291 Q196 280 233 244 Q273 198 277 77Z":"M276 75 Q240 40 211 74 Q205 111 239 148 Q258 163 291 171 Q275 149 275 124 Q297 148 308 169 Q316 132 302 98Z",asym?"M263 82 C216 112 204 151 211 188 Q218 229 189 263":"M247 81 Q257 126 282 149 M267 77 Q287 108 292 135",s,2.35);
 }
 if(id==="undercut")out+=path("M111 180 Q134 141 174 133 L164 177 Q145 196 132 214Z",c.dark,1.5,.92);
 if(id==="ponytail"||id==="braid"||id==="pigtails"||id==="bun")out+=path("M94 121 Q103 112 115 117 L116 130 Q105 133 95 132Z","#51444d",1.4);
 return out;
}
function hair(s,p,id,raw){
 const custom=C.atelierHair?.(s,p.hairTurn,id);
 if(custom!=null)return custom;
 if(s.hairStyle==="bald")return "";
 // The frontal renderer remains visible for the shallow turns. At stronger
 // angles use side silhouettes, where the rear and near-side locks have
 // different depth ordering from the frontal illustration.
 if(p.t>=.56){
   return id==="hair-back"?longBack(s,p).replaceAll("turn-hair-grad","turn-hair-rear-grad"):id==="hair-front"?profileHair(s,p):"";
 }
 if(id==="hair-back"||id==="hair-back-detail"){
   const scale=1-.09*p.t,shift=-19*p.t;
   return `<g transform="translate(${204+shift} 0) scale(${scale} 1) translate(-204 0)">${raw}</g>`;
 }
 if(id==="hair-front"){
   const scale=1-.10*p.t,shift=17*p.t;
   return shadeDef(s)+scalp(s,p)+`<g transform="translate(${204+shift} 0) scale(${scale} 1) translate(-204 0)">${raw}</g>`;
 }
 return `<g transform="translate(${204+17*p.t} 0) scale(${1-.10*p.t} 1) translate(-204 0)">${raw}</g>`;
}
function legacyNeck(s,p){
 const u=Math.sin(p.angle*Math.PI/180),dy=p.chin-352;
 const width=({original:52,oval:51,angular:62,round:45,heart:48,square:65,diamond:49,long:55,soft:53})[s.faceStyle]||52;
 const k=poseMix(p);
 const anchor=C.turnedNeckTop(s,width,p.chin-34,p.chin-38);
 const [backX,backY]=anchor.back,[frontX,frontY]=anchor.front;
 const base=395+dy*.5,bl=mix(145,136,k),br=mix(265,235,k);
 const left='M'+fmt(backX)+' '+fmt(backY)+' C'+fmt(backX-5)+' '+fmt(mix(336,292,k))+' '+fmt(bl+12)+' '+fmt(base-17)+' '+fmt(bl)+' '+fmt(base)
   +' Q'+fmt(bl-8)+' 405 65 432 Q30 441 0 460';
 const right='M400 431 Q374 420 345 414 Q'+fmt(br+8)+' 407 '+fmt(br)+' '+fmt(base)
   +' C'+fmt(br-12)+' '+fmt(base-17)+' '+fmt(frontX+4)+' '+fmt(mix(336,frontY+18,k))+' '+fmt(frontX)+' '+fmt(frontY);
 const fill=left+' V500 H400 V431 '+right.slice('M400 431 '.length)+'Z';
 const shadow='M'+fmt(frontX)+' '+fmt(frontY)+' Q'+fmt(mix(204,frontX+18,k))+' '+fmt(p.chin-7)+' '+fmt(mix(backX,frontX+64,k))+' '+fmt(p.chin-10)
   +' Q'+fmt(frontX+15)+' '+fmt(frontY+25)+' '+fmt(frontX+5)+' '+fmt(frontY+33)+'Z';
 const detail=path('M'+fmt(backX+9)+' '+fmt(backY+18)+' Q'+fmt(bl+13)+' 368 '+fmt(bl+24)+' 391',"none",1.2,.36);
 const body=paint(fill,s.skinColor)+path(left+' '+right,"none",3.1)+paint(shadow,C.shade(s.skinColor,-.24),.55)
   +'<path d="'+shadow+'" fill="url(#hatch)" opacity=".24"/>'+detail
   +path("M44 459 Q93 438 133 441 Q158 443 178 454 M357 438 Q307 431 274 442 Q254 448 232 456","none",1.3,.48);
 return orientation(body,{...p,tilt:0});
}
function neckOverlay(s,p){
 // Keep the shoulder/sleeve geometry fixed. This overlay turns the visible
 // Sternocleidomastoid lines under the jaw.
 const n={original:52,slender:39,long:44,strong:65,short:52,wide:74}[s.neckStyle]||52;
 const widths={slender:40,feminine:43,masculine:62,athletic:67,delicate:36,stocky:73,androgynous:49};
 const w=s.neckStyle==="original"?(widths[s.bodyStyle]||n):n;
 const y=p.chin+11,base=p.chin+42+(s.neckStyle==="long"?18:s.neckStyle==="short"?-12:0);
 const t=p.t,l=204-w+5,r=204+w-5;
 // A subtle diagonal shadow on the neck is drawn above the base neck but
 // below collars and the head.
 const d=`M${l} ${y-24} Q${204-20*t} ${y+11} ${r} ${y-12} L${r-3} ${y+4}
 Q${204-34*t} ${base+7} ${l+3} ${y+1}Z`;
 return paint(d,C.shade(s.skinColor,-.20),.41)+path(`M${l+8} ${y-4} Q${204-23*t} ${base-7} ${204+7*t} ${base+6}`,"none",1.2,.41);
}
const original=C.variant,originalMouthFrame=C.mouthFrame;
const headIds=new Set(["hair-back","hair-back-detail","ears","ear-detail","face","face-detail","eyes","eye-detail","eye-white","eyebrows","brow-detail","nose","nose-detail","mouth","mouth-detail","expression-effects","hair-front","hair-front-detail"]);
C.variant=(id,s,renderer)=>{
 const p=pose(s);
 if(id==="temple-hair")return renderer(s);
 if(!p.angle){
   if(p.tilt&&!C.bodyCanvas(s)&&id==="neck")return legacyNeck(s,p);
   if(p.tilt&&!C.bodyCanvas(s)&&id==="neck-detail")return "";
   return headIds.has(id)?tiltOnly(original(id,s,renderer),p):original(id,s,renderer);
 }
 if(!C.bodyCanvas(s)&&id==="neck")return legacyNeck(s,p);
 if(!C.bodyCanvas(s)&&id==="neck-detail")return "";
 if(id.startsWith("hair-")){
   let raw=original(id,s,renderer);
   if(s.hairStyle==="asymmetricWaves"&&p.sign<0&&p.t<.56)
     raw=`<g transform="translate(408 0) scale(-1 1)">${raw}</g>`;
   return orientation(hair(s,p,id,raw),p);
 }
 if(id==="face")return orientation(head(s,p),p);
 if(id==="face-detail")return orientation(faceDetail(s,p),p);
 if(id==="ears"){
   if(p.t>.36)return "";
   const far=nearEar(s,{...p,t:0,angle:0});
   const opacity=clamp((.39-p.t)/.28,0,1);
   return orientation(`<g opacity="${fmt(opacity)}" transform="translate(408 0) scale(-1 1)">${far}</g>`,p);
 }
 if(id==="ear-detail")return "";
 if(id==="eyes")return orientation(eyes(s,p),p);
 if(id==="eyebrows")return orientation(brows(s,p),p);
 if(id==="nose")return orientation(nose(s,p,original(id,s,renderer)),p);
 if(id==="mouth")return orientation(turnedMouth(s,p,original(id,s,renderer)),p);
 if(id==="expression-effects")return orientation(effects(s,p),p);
 if(["eye-detail","eye-white","brow-detail","nose-detail","mouth-detail"].includes(id))return "";
 return original(id,s,renderer);
};
C.register("turned-neck",24,s=>s.headYaw&&C.bodyCanvas(s)?orientation(neckOverlay(s,pose(s)),{...pose(s),tilt:0}):"");
C.register("temple-hair",47,s=>{const p=pose(s);return p.angle?orientation(templeHair(s,p),p):"";});
C.register("turned-ear",48,s=>s.headYaw?orientation(nearEar(s,pose(s)),pose(s)):"");
C.mouthFrame=(s,frame,active=true)=>{
 const p=pose(s);
 if(!p.angle)return tiltOnly(originalMouthFrame(s,frame,active),p);
 return orientation(turnedMouth(s,p,originalMouthFrame(s,frame,active),frame),p);
};
C.headPose=pose;
C.canvasBounds=(s,expanded)=>{
 if(s.headTilt)return expanded?{x:-65,y:-25,w:538,h:637}:{x:-45,y:-25,w:498,h:525};
 return expanded?{x:-50,y:0,w:508,h:612}:{x:0,y:0,w:400,h:500};
};
})(globalThis.SVGCharacter);
