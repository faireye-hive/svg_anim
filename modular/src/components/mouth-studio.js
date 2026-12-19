(function(C){
"use strict";
const ink="#242027";
const path=(d,fill="none",w=1.45,opacity=1)=>`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
const painted=(d,fill,opacity=1)=>`<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
// Width, lip fullness, corner lift, resting aperture and tooth visibility are
// independent art choices. Every pose uses the same Bézier topology.
const models={
 thin:{w:17,lip:1.3,lift:0,open:0,teeth:0},
 full:{w:19,lip:4.1,lift:0,open:0,teeth:0},
 wide:{w:25,lip:2.2,lift:0,open:0,teeth:0},
 petite:{w:12,lip:2.4,lift:-1,open:.5,teeth:0},
 soft:{w:18,lip:3,lift:-2,open:0,teeth:0},
 mature:{w:23,lip:1.4,lift:1,open:0,teeth:0},
 cupid:{w:18,lip:4.8,lift:0,open:.7,teeth:0},
 smile:{w:22,lip:2.7,lift:-5,open:6,teeth:.75},
 grin:{w:27,lip:2.1,lift:-6,open:9,teeth:.85},
 smirk:{w:21,lip:2,lift:-2,open:1,teeth:.18,asym:5},
 parted:{w:17,lip:3.2,lift:0,open:3.5,teeth:.4},
 fanged:{w:23,lip:2.5,lift:-4,open:7,teeth:.75,fang:true},
 firm:{w:22,lip:1,lift:1,open:0,teeth:0}
};
const originalModel={w:16,lip:1.6,lift:0,open:2,teeth:.45};
const poses={
 rest:{width:1,open:0,round:0,teeth:0,lip:0,tongue:0},
 a:{width:.93,open:11,round:.22,teeth:.55,lip:.2,tongue:.8},
 e:{width:1.17,open:6,round:0,teeth:.8,lip:0,tongue:.4},
 i:{width:1.26,open:4,round:0,teeth:.9,lip:0,tongue:.15},
 o:{width:.62,open:11,round:.85,teeth:.15,lip:1,tongue:.25},
 u:{width:.52,open:5,round:.9,teeth:0,lip:1.2,tongue:0},
 m:{width:.93,open:0,round:.2,teeth:0,lip:.8,tongue:0},
 f:{width:1.03,open:3,round:0,teeth:.95,lip:.1,tongue:0},
 l:{width:1,open:8,round:.1,teeth:.6,lip:0,tongue:.95},
 s:{width:1.12,open:3,round:0,teeth:1,lip:0,tongue:0}
};
const expressions={
 sad:{lift:2,open:1,width:.94},happy:{lift:-5,open:5,width:1.1},
 angry:{lift:4,open:2,width:1.04},neutral:{lift:0,open:0,width:1},
 surprised:{lift:0,open:9,width:.65},shy:{lift:-2,open:1,width:.91},
 fear:{lift:3,open:6,width:.85},crying:{lift:3,open:2,width:.88}
};
function frame(s,p=poses[s.viseme]||poses.rest,active=s.viseme!=="rest"){
 const model=models[s.mouthStyle]||originalModel,expression=expressions[s.expression]||expressions.neutral;
 const w=model.w*(active?p.width:expression.width),lip=Math.max(.8,model.lip+p.lip);
 const h=active?p.open:Math.max(model.open,expression.open);
 const lift=active?(expression.lift*.5+model.lift*.35):expression.lift+model.lift;
 const left=-w,right=w,l=lift+(model.asym||0)*.36,r=lift-(model.asym||0)*.64;
 const curve=Math.max(1,h*.42),low=Math.max(.6,h*.82),round=active?p.round:0;
 const upper=`M${left} ${l} C${-w*.63} ${-curve-lip*.65},${-w*.24} ${-curve-lip},0 ${-curve-lip*.48} C${w*.24} ${-curve-lip},${w*.63} ${-curve-lip*.65},${right} ${r}`;
 const lower=`C${w*.61} ${low+lip*.9},${w*.18} ${low+lip*1.05},0 ${low+lip*1.05} C${-w*.18} ${low+lip*1.05},${-w*.61} ${low+lip*.9},${left} ${l}Z`;
 const cavity=`M${left} ${l} C${-w*.56} ${-curve},${-w*.22} ${-curve},0 ${-curve*.85} C${w*.22} ${-curve},${w*.56} ${-curve},${right} ${r} C${w*.58} ${low},${w*.22} ${low},0 ${low} C${-w*.22} ${low},${-w*.58} ${low},${left} ${l}Z`;
 const lipBase=C.shade(s.skinColor,-.23),lipShadow=C.shade(s.skinColor,-.34);
 let result=h>.6?painted(upper+lower,lipBase, model.lip>3?.9:.55):"";
 if(h>.6){
   result+=path(cavity,"#514148",1.65);
   const teeth=active?p.teeth:(model.teeth||(s.expression==="happy"?.7:.14));
   const t=Math.min(h*.64,Math.max(.4,teeth*h*.7)),tw=w*(.83-round*.19);
   if(teeth>.08)result+=painted(`M${-tw} ${l*.72-curve*.12} Q${-tw*.5} ${-curve*.94} 0 ${-curve*.81} Q${tw*.5} ${-curve*.94} ${tw} ${r*.72-curve*.12} Q${tw*.51} ${t-curve*.75} 0 ${t-curve*.65} Q${-tw*.51} ${t-curve*.75} ${-tw} ${l*.72-curve*.12}Z`,"#fffdf9");
   if(model.fang&&teeth>.25)result+=painted(`M${-tw*.69} ${t-curve*.75} l3 ${Math.min(4,h*.55)} 2 -${Math.min(4,h*.55)}Z M${tw*.69} ${t-curve*.75} l-3 ${Math.min(4,h*.55)} -2 -${Math.min(4,h*.55)}Z`,"#fffdf9");
   const tongue=active?p.tongue:.47;
   if(h>3.3&&tongue>.08)result+=painted(`M${-w*.45} ${low*.75} Q${-w*.17} ${low*(.11+(1-tongue)*.35)} 0 ${low*.47} Q${w*.17} ${low*(.11+(1-tongue)*.35)} ${w*.45} ${low*.75} Q0 ${low*1.04} ${-w*.45} ${low*.75}Z`,"#b9939b");
   if(teeth>.35&&h>6&&w>19)result+=path(`M0 ${-curve*.83} L0 ${t-curve*.77}`,"none",.55,.34);
 }else{
   const closed=`M${left} ${l} C${-w*.48} ${-lip*.6},${-w*.2} ${lip*.18},0 0 C${w*.2} ${lip*.18},${w*.48} ${-lip*.6},${right} ${r}`;
   if(lip>2){
     result+=painted(upper+lower,lipBase,model.lip>3?.78:.44);
     result+=painted(`M${left} ${l} Q${-w*.32} ${-lip*1.2} 0 ${-lip*.42} Q${w*.32} ${-lip*1.2} ${right} ${r} Q0 ${lip*.1} ${left} ${l}Z`,lipShadow,.33);
   }
   result+=path(closed,"none",model.lip<2?1.85:1.5);
 }
 if(lip>3.4)result+=painted(`M${-w*.35} ${low+lip*.75} Q0 ${low+lip*.4} ${w*.35} ${low+lip*.75} Q0 ${low+lip*.96} ${-w*.35} ${low+lip*.75}Z`,"#fffdf9",.4);
 if(lip>2.5)result+=path(`M${-w*.36} ${low+lip*.55} Q0 ${low+lip*.88} ${w*.36} ${low+lip*.55}`,"none",.7,.30);
 result+=path(`M${-w*.27} ${low+lip+4} Q0 ${low+lip+5} ${w*.27} ${low+lip+4}`,"none",.9,.44);
 if(w>20)result+=path(`M${left-2} ${l+2} l2 -2 M${right} ${r} l2 2`,"none",1.05,.60);
 return `<g transform="translate(204 304)">${result}</g>`;
}
const previous=C.variant;
C.variant=(id,s,origin)=>{
 if(id==="mouth"&&(s.mouthStyle!=="original"||s.viseme!=="rest")){
   // The previous anatomy wrapper positions this component for each face.
   return position(s,frame(s));
 }
 if(id==="mouth-detail"&&(s.mouthStyle!=="original"||s.viseme!=="rest"))return "";
 if(id==="nose"&&s.noseStyle==="simple")return `<g transform="translate(0 ${({original:0,oval:0,angular:3,round:-3,heart:-1,square:4,diamond:2,long:8,soft:-1})[s.faceStyle]||0})">${path("M204 248 Q198 261 204 264","none",1.7)}<circle cx="204" cy="266" r="1.3" fill="${ink}"/></g>`;
 if(id==="nose-detail"&&s.noseStyle==="simple")return "";
 return previous(id,s,origin);
};
function position(s,markup){
 const y={original:0,oval:4,angular:7,round:-4,heart:1,square:7,diamond:5,long:17,soft:-1}[s.faceStyle]||0;
 return y?`<g transform="translate(0 ${y})">${markup}</g>`:markup;
}
C.mouthPoses=Object.freeze(poses);
C.mouthFrame=(s,pose,active=true)=>position(s,frame(s,pose,active));
})(globalThis.SVGCharacter);
