(function(C){
"use strict";
const ink="#202027";
const path=(d,fill="none",width=2,opacity=1)=>`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
const paint=(d,color,opacity=1)=>`<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
const builds={
 original:{width:193,slope:40,neck:51,trap:12,waist:0},
 slender:{width:167,slope:45,neck:40,trap:6,waist:13},
 feminine:{width:175,slope:43,neck:43,trap:8,waist:17},
 masculine:{width:213,slope:35,neck:62,trap:17,waist:4},
 athletic:{width:221,slope:28,neck:67,trap:22,waist:10},
 delicate:{width:155,slope:49,neck:36,trap:5,waist:11},
 stocky:{width:228,slope:30,neck:73,trap:22,waist:-2},
 androgynous:{width:186,slope:38,neck:49,trap:10,waist:8}
};
const chins={original:352,oval:357,angular:357,round:344,heart:354,square:358,diamond:365,long:377,soft:348};
function dims(s){
 const b=builds[s.bodyStyle],chin=chins[s.faceStyle]||352;
 const necks={original:[b.neck,0],slender:[39,5],long:[44,18],strong:[65,-3],short:[b.neck,-15],wide:[74,-4]};
 const [n,length]=necks[s.neckStyle],cx=204,base=chin+48+length;
 const left=cx-b.width,right=cx+b.width;
 const shoulderY=base+b.slope, armY=shoulderY+43, waistY=612;
 const angle=Math.abs(s.headYaw||0),dir=s.headYaw<0?-1:1;
 const k=Math.min(1,angle/60),mix=(a,b,t)=>a+(b-a)*t;
 const anchors=C.userProfileAnchors?.({...s,headYaw:Math.max(60,angle)})||{back:[128,272],front:[189,307]};
 const back=anchors.back,front=anchors.front;
 const a=dir>0?back:[408-front[0],front[1]],z=dir>0?front:[408-back[0],back[1]];
 const topL=mix(cx-n,a[0],k),topR=mix(cx+n,z[0],k);
 const topLY=mix(chin-56,a[1],k),topRY=mix(chin-56,z[1],k);
 return {...b,cx,chin,n,base,left,right,shoulderY,armY,waistY,l:cx-n,r:cx+n,topL,topR,topLY,topRY};
}
function anatomyOutline(d){
 const {cx,l,r,chin,base,left,right,shoulderY,armY,width,trap,waist,waistY,topL,topR,topLY,topRY}=d;
 return `M${topL} ${topLY} C${mixNeck(topL,l)} ${topLY+(base-topLY)*.35} ${l+2} ${base-13} ${l-13} ${base}
 C${l-29} ${base+trap} ${left+62} ${shoulderY-19} ${left+22} ${shoulderY-6}
 Q${left-2} ${shoulderY+2} ${left-9} ${armY} Q${left-14} ${armY+52} ${left+waist} ${waistY}
 L${right-waist} ${waistY} Q${right+14} ${armY+52} ${right+9} ${armY}
 Q${right+2} ${shoulderY+2} ${right-22} ${shoulderY-6}
 C${right-62} ${shoulderY-19} ${r+29} ${base+trap} ${r+13} ${base}
 C${r-2} ${base-13} ${mixNeck(topR,r)} ${topRY+(base-topRY)*.35} ${topR} ${topRY}Z`;
}
function mixNeck(a,b){return a+(b-a)*.45;}
function torso(s,d){
 const {cx,l,r,chin,base,left,right,shoulderY,armY,trap}=d, skin=s.skinColor;
 const shade=C.shade(skin,-.28), soft=C.shade(skin,-.16);
 let a=path(anatomyOutline(d),skin,3.05);
 a+=paint(`M${left+18} ${shoulderY+9} Q${left+40} ${shoulderY+24} ${left+45} ${armY+36} Q${left+14} ${armY+15} ${left+18} ${shoulderY+9}Z M${right-18} ${shoulderY+9} Q${right-40} ${shoulderY+24} ${right-45} ${armY+36} Q${right-14} ${armY+15} ${right-18} ${shoulderY+9}Z`,soft,.26);
 const neckShadow=`M${l+1} ${chin-11} Q${cx} ${chin+24} ${r-1} ${chin-11} L${r-2} ${chin+9} Q${cx+15} ${chin+43} ${l+3} ${chin+7}Z`;
 a+=paint(neckShadow,shade,.64)+`<path d="${neckShadow}" fill="url(#hatch)" opacity=".23"/>`;
 a+=paint(`M${l+3} ${chin+15} Q${l+12} ${base-12} ${cx-14} ${base+27} Q${l-3} ${base+8} ${l+3} ${chin+15}Z`,soft,.45);
 a+=paint(`M${r-3} ${chin+15} Q${r-12} ${base-12} ${cx+14} ${base+27} Q${r+3} ${base+8} ${r-3} ${chin+15}Z`,soft,.45);
 a+=path(`M${l+4} ${chin+19} Q${l+8} ${base-8} ${cx-14} ${base+27} M${r-4} ${chin+19} Q${r-8} ${base-8} ${cx+14} ${base+27}`,"none",1.45,.53);
 a+=path(`M${left+27} ${shoulderY+4} Q${l-22} ${base+12} ${cx-17} ${base+32} M${right-27} ${shoulderY+4} Q${r+22} ${base+12} ${cx+17} ${base+32}`,"none",1.7,.65);
 a+=path(`M${cx-12} ${base+33} Q${cx} ${base+43} ${cx+12} ${base+33}`,"none",1.25,.48);
 a+=path(`M${left+30} ${shoulderY+15} Q${left+41} ${armY-5} ${left+38} ${armY+27} M${right-30} ${shoulderY+15} Q${right-41} ${armY-5} ${right-38} ${armY+27}`,"none",1.1,.35);
 if(["masculine","athletic","stocky"].includes(s.bodyStyle)||s.neckStyle==="strong")a+=path(`M${cx-5} ${chin+36} Q${cx-1} ${chin+43} ${cx+5} ${chin+36}`,"none",1.3,.44);
 return a;
}
const edge=(d,opening)=>{
 const {left,right,shoulderY,armY,waist,waistY}=d;
 return `M${left+20} ${shoulderY-7} ${opening} L${right-20} ${shoulderY-7}
 Q${right+5} ${shoulderY+5} ${right+12} ${armY} Q${right+20} ${armY+60} ${right-waist+6} ${waistY}
 H${left+waist-6} Q${left-20} ${armY+60} ${left-12} ${armY} Q${left-5} ${shoulderY+5} ${left+20} ${shoulderY-7}Z`;
};
const seam=(d)=>{
 const {left,right,shoulderY,armY,waistY}=d;
 return path(`M${left+46} ${shoulderY+1} Q${left+62} ${armY+14} ${left+49} ${waistY} M${right-46} ${shoulderY+1} Q${right-62} ${armY+14} ${right-49} ${waistY}`,"none",1.25,.52);
};
function folds(d,c,y=0){
 const {left,right,armY,cx}=d;
 return paint(`M${left+18} ${armY} Q${left+63} ${armY+25} ${cx-62} ${armY+48} Q${left+51} ${armY+27} ${left+23} ${armY+35}Z`,C.shade(c,-.25),.5)
 +paint(`M${right-18} ${armY} Q${right-63} ${armY+25} ${cx+62} ${armY+48} Q${right-51} ${armY+27} ${right-23} ${armY+35}Z`,C.shade(c,-.25),.5)
 +path(`M${left+27} ${armY+5+y} Q${left+47} ${armY+26+y} ${left+68} ${armY+31+y} M${right-27} ${armY+5+y} Q${right-47} ${armY+26+y} ${right-68} ${armY+31+y}`,"none",1.1,.38);
}
function neckRound(d,deep=39){
 const {l,r,base,cx}=d;
 return `Q${l-9} ${base+4} ${l-6} ${base+5} Q${cx} ${base+deep*1.9} ${r+6} ${base+5} Q${r+9} ${base+4} ${r+11} ${base+2}`;
}
function roundTrim(d,deep,c,w=8){
 const {l,r,base,cx}=d;
 return path(`M${l-6} ${base+5} Q${cx} ${base+deep*1.9} ${r+6} ${base+5}`, "none",w,.76).replace('stroke="'+ink+'"','stroke="'+c+'"')
 +path(`M${l-7} ${base+10} Q${cx} ${base+deep*1.9+8} ${r+7} ${base+10}`,"none",1,.48);
}
function garment(s,d){
 const c=s.clothingColor,a=s.accentColor, dark=C.shade(c,-.31),light=C.shade(c,.24),{cx,l,r,base,left,right,shoulderY,armY,waistY}=d;
 const round=depth=>edge(d,neckRound(d,depth));
 const vneck=depth=>edge(d,`L${l-3} ${base+1} L${cx} ${base+depth} L${r+3} ${base+1}`);
 const fabric="url(#wardrobe-fabric)";
 const gradient=`<defs><linearGradient id="wardrobe-fabric" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${C.shade(c,.14)}"/><stop offset=".46" stop-color="${c}"/><stop offset="1" stop-color="${C.shade(c,-.13)}"/></linearGradient></defs>`;
 const baseCloth=(outline,color=c)=>path(outline,color===c?fabric:color,2.8)+seam(d)+folds(d,color);
 let m="";
 switch(s.clothing){
 case "tee":
   m=baseCloth(round(30))+roundTrim(d,30,dark,8);break;
 case "vneck":
   m=baseCloth(vneck(72))+path(`M${l-3} ${base+1} L${cx} ${base+72} L${r+3} ${base+1}`,"none",7,.54).replace('stroke="'+ink+'"','stroke="'+dark+'"')+path(`M${l-4} ${base+7} L${cx} ${base+79} L${r+4} ${base+7}`,"none",1.05,.65);break;
 case "tank":{
   const opening=`M${left+52} ${waistY} L${left+43} ${armY+18} Q${left+87} ${armY-10} ${left+76} ${shoulderY-15} L${l-8} ${base+4} Q${cx} ${base+108} ${r+8} ${base+4} L${right-76} ${shoulderY-15} Q${right-87} ${armY-10} ${right-43} ${armY+18} L${right-52} ${waistY}Z`;
   m=path(opening,fabric,2.5)+path(`M${l-8} ${base+11} Q${cx} ${base+115} ${r+8} ${base+11}`,"none",1.2,.55)+path(`M${left+80} ${shoulderY-9} Q${left+93} ${armY-7} ${left+50} ${armY+21} M${right-80} ${shoulderY-9} Q${right-93} ${armY-7} ${right-50} ${armY+21}`,"none",1.2,.55);break;}
 case "turtleneck":{
   m=baseCloth(round(17))+path(`M${l-5} ${base+12} L${l-6} ${base-24} Q${cx} ${base-16} ${r+6} ${base-24} L${r+5} ${base+12} Q${cx} ${base+38} ${l-5} ${base+12}Z`,c,2.35);
   for(let i=0;i<11;i++){let x=l-2+(2*d.n+4)*i/10;m+=path(`M${x} ${base-19} L${x} ${base+16}`,"none",.8,.35);}
   m+=path(`M${l-5} ${base-17} Q${cx} ${base-7} ${r+5} ${base-17}`,"none",1,.35);break;}
 case "shirt":
 case "uniform":
 case "sailor":{
   m=baseCloth(vneck(66),c);
   m+=path(`M${l-4} ${base-5} L${cx} ${base+62} L${cx-28} ${base+82} L${l-31} ${base+21}Z`,light,2)+path(`M${r+4} ${base-5} L${cx} ${base+62} L${cx+28} ${base+82} L${r+31} ${base+21}Z`,light,2);
   m+=path(`M${cx-6} ${base+68} L${cx-6} ${waistY} M${cx+5} ${base+72} L${cx+5} ${waistY}`,"none",1.1,.5);
   for(let i=0;i<4;i++)m+=`<circle cx="${cx}" cy="${base+84+i*28}" r="2.5" fill="${a}" stroke="${ink}" stroke-width="1"/>`;
   if(s.clothing==="uniform")m+=path(`M${cx-106} ${base+107} h48 v39 q-24 12 -48 0Z`,light,1.5)+path(`M${cx-106} ${base+116} h48`,"none",1.1)+`<circle cx="${cx-82}" cy="${base+119}" r="2.2" fill="${a}"/>`;
   if(s.clothing==="sailor"){
     m+=path(`M${left+38} ${shoulderY-3} Q${cx} ${base+163} ${right-38} ${shoulderY-3} L${r+8} ${base+13} L${cx} ${base+100} L${l-8} ${base+13}Z`,a,2);
     m+=path(`M${left+49} ${shoulderY+6} Q${cx} ${base+144} ${right-49} ${shoulderY+6}`,"none",2.2).replace('stroke="'+ink+'"','stroke="'+light+'"');
     m+=path(`M${cx} ${base+105} Q${cx-56} ${base+83} ${cx-46} ${base+124} L${cx-7} ${base+115} L${cx-25} ${base+152} L${cx} ${base+133} L${cx+25} ${base+152} L${cx+7} ${base+115} L${cx+46} ${base+124} Q${cx+56} ${base+83} ${cx} ${base+105}Z`,light,1.8);
   }break;}
 case "hoodie":{
   m=baseCloth(round(24));
   m+=path(`M${l-23} ${base-2} Q${l-57} ${base-26} ${l-51} ${base-6} Q${l-44} ${base+27} ${cx} ${base+58} Q${r+44} ${base+27} ${r+51} ${base-6} Q${r+57} ${base-26} ${r+23} ${base-2} L${r+9} ${base+12} Q${cx} ${base+72} ${l-9} ${base+12}Z`,dark,2.35);
   m+=path(`M${cx-31} ${base+34} Q${cx-40} ${base+82} ${cx-30} ${base+119} M${cx+31} ${base+34} Q${cx+40} ${base+82} ${cx+30} ${base+119}`,"none",3.1).replace('stroke="'+ink+'"','stroke="'+a+'"');
   m+=path(`M${cx-31} ${base+117} v6 M${cx+31} ${base+117} v6`,"none",2.2);break;}
 case "blazer":
 case "leather":{
   m=baseCloth(vneck(115),c);
   m+=path(`M${l-1} ${base+1} L${cx} ${base+113} L${r+1} ${base+1} L${cx+46} ${waistY} H${cx-46}Z`,a,1.2);
   m+=path(`M${l-7} ${base-8} L${l-40} ${base+17} L${l-17} ${base+53} L${l-45} ${base+66} L${cx-9} ${base+153} L${cx-42} ${base+57}Z`,light,2);
   m+=path(`M${r+7} ${base-8} L${r+40} ${base+17} L${r+17} ${base+53} L${r+45} ${base+66} L${cx+9} ${base+153} L${cx+42} ${base+57}Z`,light,2);
   m+=path(`M${cx-112} ${base+112} h48 M${cx+65} ${base+118} h49`,"none",2,.72);
   if(s.clothing==="leather")m+=path(`M${cx+4} ${base+136} L${cx-10} ${waistY}`,"none",3).replace('stroke="'+ink+'"','stroke="'+a+'"');
   else m+=`<circle cx="${cx}" cy="${base+151}" r="3.6" fill="${dark}" stroke="${ink}" stroke-width="1"/>`;break;}
 case "dress":{
   const top=`M${left+33} ${waistY} L${left+34} ${armY+20} Q${left+70} ${armY-6} ${left+73} ${shoulderY-20} L${l-14} ${base+14} Q${cx-28} ${base+30} ${cx} ${base+73} Q${cx+28} ${base+30} ${r+14} ${base+14} L${right-73} ${shoulderY-20} Q${right-70} ${armY-6} ${right-34} ${armY+20} L${right-33} ${waistY}Z`;
   m=path(top,fabric,2.4)+path(`M${l-14} ${base+19} Q${cx-28} ${base+35} ${cx} ${base+80} Q${cx+28} ${base+35} ${r+14} ${base+19}`,"none",1.5,.65)
   +path(`M${cx-46} ${base+93} Q${cx-31} ${base+133} ${cx-45} ${waistY} M${cx+46} ${base+93} Q${cx+31} ${base+133} ${cx+45} ${waistY}`,"none",1.25,.56);break;}
 case "offshoulder":{
   const outline=`M${left-7} ${shoulderY+32} Q${cx-90} ${base+62} ${cx} ${base+83} Q${cx+90} ${base+62} ${right+7} ${shoulderY+32} L${right+6} ${waistY} H${left-6}Z`;
   m=path(outline,fabric,2.6)+path(`M${left-6} ${shoulderY+40} Q${cx-90} ${base+72} ${cx} ${base+91} Q${cx+90} ${base+72} ${right+6} ${shoulderY+40}`,"none",2).replace('stroke="'+ink+'"','stroke="'+a+'"')+folds(d,c,8);break;}
 case "kimono":{
   m=baseCloth(vneck(116),c);
   m+=path(`M${l-5} ${base-4} L${cx+62} ${waistY} L${cx+30} ${waistY} L${l-29} ${base+10}Z`,a,2);
   m+=path(`M${r+5} ${base-4} L${cx-75} ${waistY} L${cx-39} ${waistY} L${r+29} ${base+10}Z`,a,2);
   m+=path(`M${l-22} ${base+8} L${cx+42} ${waistY} M${r+22} ${base+8} L${cx-55} ${waistY}`,"none",1.1,.6);break;}
 default:return "";
 }
 return gradient+m;
}
function active(s){return s.bodyStyle!=="original"||s.neckStyle!=="original"||s.clothing!=="none";}
const previous=C.variant;
C.variant=(id,s,origin)=>{
 if(active(s)&&id==="neck")return torso(s,dims(s));
 if(active(s)&&id==="neck-detail")return "";
 return previous(id,s,origin);
};
C.register("clothing",25,s=>s.clothing==="none"?"":garment(s,dims(s)));
C.bodyCanvas=active;
})(globalThis.SVGCharacter);
