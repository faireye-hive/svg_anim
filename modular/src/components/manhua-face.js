(function(C){
"use strict";
// Corresponding cubic Béziers: crown, temple, brow, nose tip, nostril,
// philtrum/lips, chin, mandibular angle and occiput. Right-positive drawing.
const K=[
{deg:0,eye:[147,202,1,260,202,1],ear:[94,230,1],neck:[150,321,256,321],nose:[204,254],lip:[204,297],face:[
[204,30],[270,30,315,82,318,154],[320,174,320,195,314,217],[313,231,311,241,307,253],[304,268,302,275,296,284],[287,300,275,313,259,324],[238,340,214,352,204,352],[194,352,170,340,149,324],[124,303,107,278,101,254],[92,228,88,186,90,154],[93,82,138,30,204,30]]},
{deg:30,eye:[178,201,1,279,200,.77],ear:[112,228,1.08],neck:[149,303,234,339],nose:[259,252],lip:[253,296],face:[
[193,30],[265,30,316,86,319,155],[321,179,321,196,316,216],[316,228,315,240,313,251],[310,263,307,275,303,283],[296,300,286,314,273,327],[256,343,244,352,234,351],[213,348,183,334,159,317],[132,299,108,271,99,247],[90,220,81,182,84,151],[88,82,125,30,193,30]]},
{deg:45,eye:[200,201,.97,289,200,.61],ear:[126,227,1.17],neck:[149,297,224,341],nose:[282,251],lip:[271,297],face:[
[183,30],[259,30,313,83,318,154],[320,177,320,196,315,216],[315,228,316,241,316,251],[315,262,312,274,309,283],[302,301,296,314,284,329],[269,348,258,353,248,351],[224,347,192,335,166,317],[137,297,111,275,100,250],[87,224,76,185,78,151],[81,83,113,30,183,30]]},
{deg:60,eye:[222,200,.86,299,198,0],ear:[150,226,1.26],neck:[151,297,218,336],nose:[308,253],lip:[288,297],face:[
[174,30],[249,30,308,82,315,155],[318,178,316,194,312,214],[311,227,317,239,321,252],[320,259,313,266,312,274],[311,287,307,311,295,330],[283,348,272,353,263,350],[229,346,202,336,176,317],[146,294,120,278,104,253],[85,223,70,184,71,150],[73,82,107,30,174,30]]},
{deg:90,eye:[259,199,.65,298,197,0],ear:[174,224,1.33],neck:[149,288,211,326],nose:[317,253],lip:[298,294],face:[
[167,30],[236,30,294,73,306,150],[310,174,311,194,306,215],[300,230,314,246,320,253],[323,260,311,263,308,270],[304,280,307,283,304,288],[307,296,299,329,278,347],[266,351,240,338,212,327],[181,317,122,281,100,254],[82,233,62,184,62,149],[63,82,101,30,167,30]]}
];
const ink="#29232a",soft="#8a6667",f=n=>+n.toFixed(2),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function pose(s){
 const a=Math.abs(s.headYaw||0);let i=K.findIndex(k=>k.deg>=a); if(i<=0)i=1;
 const A=K[i-1],B=K[i],t=clamp((a-A.deg)/(B.deg-A.deg),0,1);
 const v=(x,y)=>x.map((n,j)=>f(lerp(n,y[j],t)));
 const o={a,k:a/90};
 for(const k of ["eye","ear","neck","nose","lip"])o[k]=v(A[k],B[k]);
 o.face=A.face.map((seg,j)=>v(seg,B.face[j]));return o;
}
C.manhuaFacePose=pose;
// Canonical coordinates. The wardrobe renderer owns horizontal mirroring.
C.manhuaNeckTop=s=>{
 const [x,y,z,w]=pose(s).neck;
 return {back:[x,y],front:[z,w]};
};
function line(d,w=1.5,fill="none",stroke=ink){
 return '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
}
const shade=(d,c,o)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>';
const svgPath=p=>"M"+p.face[0].join(" ")+p.face.slice(1).map(x=>" C"+x.join(" ")).join("")+"Z";
const ell=(x,y,rx,ry,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" opacity="'+o+'"/>';
function eye(s,p,i){
 const [x,y,sx]=p.eye.slice(i*3,i*3+3);
 if(sx<.16)return "";
 const turn=i?1-sx:p.k,tilt=s.expression==="angry"?4:s.expression==="sad"?-2:0;
 const e=s.eyeStyle;
 const h=(e==="wide"?17:e==="narrow"||e==="hooded"?9:e==="fox"?12:15)+(s.expression==="surprised"?3:0);
 const inner=-2+tilt,edge=-3-3*turn,low=10-3*turn;
 const d="M-36 "+edge+" C-22 "+(-h-5)+" 14 "+(-h-5)+" 30 "+inner+" C16 "+(low+6)+" -18 "+(low+7)+" -36 "+edge+"Z";
 const id="eye-clip-"+i,sgn=i?-1:1;
 const dx=(s.gaze==="left"?-6:s.gaze==="right"?6:0)*sgn*(s.headYaw<0?-1:1)+5*turn;
 const dy=s.gaze==="up"?-3:s.gaze==="down"?3:0,rx=f(13-3*turn);
 let body;
 if(s.eyesClosed){
   const cy=s.expression==="happy"?-13:10;
   body=line("M-36 -3 Q-6 "+cy+" 30 "+inner,3.15)+line("M-34 -1 l-7 3 M-29 2 l-5 4",1.15);
 }else{
   body='<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath></defs>'+line(d,1.05,"#fffdfa")+
    '<g clip-path="url(#'+id+')" transform="translate(0 0)">'+
    ell(dx,dy,rx,15,"url(#irisGrad)")+ell(dx,dy-1,rx*.39,8,ink)+ell(dx-4,dy-5,3.5,3.1,"#fff")+ell(dx+4,dy+4,1.65,1.5,"#fff",.72)+'</g>'+
    line("M-44 -7 Q-37 -5 -34 -8 C-20 "+(-h-8)+" 13 "+(-h-8)+" 30 "+inner+" C12 "+(-h-1)+" -16 "+(-h-2)+" -33 -4Z",1.07,ink)+
    line("M-36 -7 l-7 -4 M-37 -5 l-8 2 M-33 -6 l-6 -6",.85)+line("M-21 8 Q-3 17 17 10 M-25 9 l-3 3",.8,"none",soft)+
    line("M-29 "+(-h-9)+" Q-3 "+(-h-17)+" 22 "+(-h-8),.85,"none",soft);
 }
 return '<g transform="translate('+x+' '+y+') scale('+(sgn*sx)+' '+f(1-.23*turn)+')">'+body+'</g>';
}
function brows(s,p){
 let out="";
 for(let i=0;i<2;i++){
   const [x,y,w]=p.eye.slice(i*3,i*3+3);if(w<.16)continue;
   const t=s.expression==="angry"?9:s.expression==="sad"?-5:0;
   out+='<g transform="translate('+x+' '+(y-37)+') scale('+(i?-w:w)+' 1)">'+
   line("M-34 1 C-20 -10 7 "+(-12+t*.45)+" 26 "+(t-1)+" C5 "+(-7+t*.45)+" -17 -6 -34 1Z",.5,C.shade(s.hairColor,-.40))+'</g>';
 }
 return out;
}
function ear(s,x,y,scale){
 return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+
 line("M9 -21 C-3 -31 -15 -26 -17 -11 C-20 2 -13 18 -1 25 Q7 30 13 19",1.45,s.skinColor)+
 shade("M-10 -11 Q-5 -21 7 -13 Q-2 -5 3 7 L-2 17 Q-12 5 -10 -11Z",C.shade(s.skinColor,-.18),.43)+
 line("M-10 -11 Q-8 -24 4 -18 M0 -10 Q-7 -8 -4 1 Q-2 5 4 5 M5 9 Q12 13 5 19",.85,"none",soft)+'</g>';
}
const mirror=v=>'<g transform="translate(408 0) scale(-1 1)">'+v+'</g>';
function neck(s,p){
 const [x,y,z,w]=p.neck,bl=lerp(146,138,p.k),br=lerp(262,230,p.k);
 const l="M"+x+" "+y+" C"+(x+4)+" "+(y+27)+" "+(bl+12)+" 379 "+bl+" 395 Q132 410 79 427 Q37 438 0 457";
 const r="M"+z+" "+w+" C"+(z-6)+" "+(w+19)+" "+(br-10)+" 385 "+br+" 397 Q"+(br+18)+" 412 330 420 Q368 428 400 447";
 // Fill follows the outline through the shoulders; the head hides its upper closure.
 const full=l+" V500 H400 V447 Q368 428 330 420 Q"+(br+18)+" 412 "+br+" 397 C"+(br-10)+" 385 "+(z-6)+" "+(w+19)+" "+z+" "+w+" Z";
 return shade(full,s.skinColor,1)+line(l+" "+r,1.85)+
  shade("M"+x+" "+y+" Q"+lerp(205,185,p.k)+" "+lerp(364,329,p.k)+" "+z+" "+w+" L"+(z-3)+" "+(w+11)+" Q"+lerp(200,169,p.k)+" "+lerp(367,342,p.k)+" "+(x+4)+" "+(y+17)+"Z",C.shade(s.skinColor,-.26),.52)+
  line("M74 440 Q126 425 155 431 M326 438 Q279 425 251 433",.9,"none",soft);
}
function render(s,id,p,frame){
 const x=p.nose[0],y=p.nose[1],lx=p.lip[0],ly=p.lip[1],k=p.k;
 switch(id){
 case "face":return line(svgPath(p),2.10,s.skinColor);
 case "face-detail": {
   // A narrow warm wash rather than heavy construction lines.
   const ax=p.eye[0]-12,ay=p.eye[1]+27;
   return ell(ax,ay,21*(1-.4*k),6,C.shade(s.skinColor,-.25),.10)+
    (p.eye[5]>.25?ell(p.eye[3]+5,p.eye[4]+27,16*p.eye[5],5,C.shade(s.skinColor,-.25),.10):"");
 }
 case "ears":return k<.42?'<g opacity="'+f(1-k/.42)+'">'+mirror(ear(s,94,230,1))+'</g>':"";
 case "turned-ear":return ear(s,...p.ear);
 case "ear-detail":case "eye-detail":case "eye-white":case "brow-detail":case "nose-detail":case "mouth-detail":case "expression-effects":return "";
 case "eyes":return eye(s,p,0)+eye(s,p,1);
 case "eyebrows":return brows(s,p);
 case "nose":
   return (k>.22&&k<.90?line("M"+f(x-7)+" "+f(y-22)+" Q"+f(x-8)+" "+f(y-10)+" "+f(x-2)+" "+f(y-4),.9,"none",soft):"")+
    line("M"+f(x-2-10*k)+" "+f(y+4)+" q2 -2 4 0",1.35);
 case "mouth":{
   const fr=frame||C.mouthPoses?.[s.viseme],open=s.viseme!=="rest"||frame?Math.min(13,fr?.open||0):s.expression==="surprised"?7:0;
   const w=(s.mouthStyle==="wide"?23:17)*(1-.36*k),corner=s.expression==="happy"?-3:s.expression==="sad"?2:0;
   const right=lx+w*.52*(1-k),left=lx-w*.65;
   const d="M"+f(left)+" "+f(ly+corner)+" Q"+lx+" "+(ly-2)+" "+f(right)+" "+ly;
   return (open>1?line(d+" Q"+lx+" "+f(ly+open)+" "+f(left)+" "+f(ly+corner)+"Z",1.25,"#704e57"):line(d,1.22))+
    line("M"+f(lx-4)+" "+(ly+6)+" q4 1 7 0",.75,"none",soft);
 }
 default:return null;
 }
}
function placed(s,body){
 if(!body)return body;
 if(s.headYaw<0)body=mirror(body);
 return s.headTilt?'<g transform="rotate('+s.headTilt+' 204 352)">'+body+'</g>':body;
}
C.manhuaFace=(s,id)=>{
 if(!C.bodyCanvas?.(s)){
   if(id==="neck")return s.headYaw<0?mirror(neck(s,pose(s))):neck(s,pose(s));
   if(id==="neck-detail"||id==="turned-neck")return "";
 }
 return placed(s,render(s,id,pose(s)));
};
C.manhuaMouthFrame=(s,frame,active=true)=>placed(s,render(active?s:{...s,viseme:"rest"},"mouth",pose(s),active?frame:null));
})(globalThis.SVGCharacter);
