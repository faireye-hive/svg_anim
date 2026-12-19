(function(C){
"use strict";
const brows={"happy": "<path d=\"M 104 166 C 128 146, 162 146, 184 156 C 162 152, 132 152, 104 166 Z\" fill=\"#333333\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" /><path d=\"M 302 166 C 278 146, 244 146, 222 156 C 244 152, 274 152, 302 166 Z\" fill=\"#333333\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" />", "angry": "<path d=\"M 102 152 C 132 158, 165 172, 188 188 C 168 168, 134 150, 102 152 Z\" fill=\"#222222\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" /><path d=\"M 304 152 C 274 158, 241 172, 218 188 C 238 168, 272 150, 304 152 Z\" fill=\"#222222\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" /><path d=\"M 193 178 L 190 189 M 213 178 L 216 189\" stroke=\"#181818\" stroke-width=\"1.5\" stroke-linecap=\"round\" />", "surprised": "<path d=\"M 106 154 C 128 134, 162 132, 184 142 C 162 138, 132 140, 106 154 Z\" fill=\"#333333\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" /><path d=\"M 300 154 C 278 134, 244 132, 222 142 C 244 138, 274 140, 300 154 Z\" fill=\"#333333\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" />", "crying": "<path d=\"M 102 178 C 122 158, 158 152, 185 142 C 175 152, 145 158, 102 178 Z\" fill=\"#333333\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" /><path d=\"M 188 138 L 185 146\" stroke=\"#181818\" stroke-width=\"1.4\" stroke-linecap=\"round\" /><path d=\"M 304 178 C 284 158, 248 152, 221 142 C 231 152, 261 158, 304 178 Z\" fill=\"#333333\" stroke=\"#181818\" stroke-width=\"1.6\" stroke-linejoin=\"round\" /><path d=\"M 218 138 L 221 146\" stroke=\"#181818\" stroke-width=\"1.4\" stroke-linecap=\"round\" />"};
const mouths={"happy": "<g transform=\"translate(204, 301)\">\n      <path d=\"M -20 -2 C -8 2, 8 2, 20 -2 C 16 15, -16 15, -20 -2 Z\" fill=\"#e2e2e2\" stroke=\"#181818\" stroke-width=\"2.2\" stroke-linejoin=\"round\" />\n      <path d=\"M -11 7 Q 0 3 11 7 C 7 12, -7 12, -11 7 Z\" fill=\"#a8a8a8\" />\n      <path d=\"M -7 17 Q 0 19 7 17\" fill=\"none\" stroke=\"#555555\" stroke-width=\"1.4\" stroke-linecap=\"round\" />\n    </g>", "angry": "<g transform=\"translate(204, 304)\">\n      <path d=\"M -20 7 C -12 -5, 12 -5, 20 7 C 12 12, -12 12, -20 7 Z\" fill=\"#d4d4d4\" stroke=\"#181818\" stroke-width=\"2.2\" stroke-linejoin=\"round\" />\n      <path d=\"M -14 2 Q 0 -1 14 2\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.8\" stroke-linecap=\"round\" />\n      <path d=\"M -10 8 Q 0 5 10 8 Z\" fill=\"#888888\" />\n    </g>", "surprised": "<ellipse cx=\"204\" cy=\"304\" rx=\"8\" ry=\"10\" fill=\"#cccccc\" stroke=\"#181818\" stroke-width=\"2.2\" /><path d=\"M 199 308 Q 204 305 209 308\" fill=\"none\" stroke=\"#888888\" stroke-width=\"2\" stroke-linecap=\"round\" />", "crying": "<g transform=\"translate(204, 304)\">\n      <path d=\"M -15 3 C -10 -4, 10 -4, 15 3 C 10 8, -10 8, -15 3 Z\" fill=\"#d9d9d9\" stroke=\"#181818\" stroke-width=\"2\" stroke-linejoin=\"round\" />\n      <path d=\"M -10 1 C -5 -1.5, 5 -1.5, 10 1\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.6\" stroke-linecap=\"round\" />\n      <path d=\"M -7 5 Q 0 2.5 7 5 Q 0 7.5 -7 5 Z\" fill=\"#8c8c8c\" />\n    </g>"};
const effects={"happy": "<ellipse cx=\"138\" cy=\"242\" rx=\"22\" ry=\"7\" fill=\"url(#cheekHatch)\" opacity=\"0.6\" /><ellipse cx=\"268\" cy=\"242\" rx=\"22\" ry=\"7\" fill=\"url(#cheekHatch)\" opacity=\"0.6\" />", "angry": "<g transform=\"translate(275, 130)\" stroke=\"#181818\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\">\n      <path d=\"M -7 -7 Q -1 -1 -7 4\" />\n      <path d=\"M 7 -7 Q 1 -1 7 4\" />\n      <path d=\"M -4 -10 Q 0 -5 4 -10\" />\n      <path d=\"M -4 7 Q 0 2 4 7\" />\n    </g>", "surprised": "<path d=\"M 304 162 C 300 172, 297 180, 299 185 C 301 189, 307 189, 309 185 C 311 180, 308 172, 304 162 Z\" fill=\"#ffffff\" stroke=\"#181818\" stroke-width=\"1.5\" />", "crying": "<ellipse cx=\"138\" cy=\"244\" rx=\"22\" ry=\"8\" fill=\"url(#cheekHatch)\" opacity=\"0.55\" /><ellipse cx=\"268\" cy=\"244\" rx=\"22\" ry=\"8\" fill=\"url(#cheekHatch)\" opacity=\"0.55\" /><g transform=\"translate(145, 204)\">\n      <path d=\"M -26 14 C -30 19, -28 25, -20 24 C -12 23, -6 21, 2 21 C 12 21, 19 18, 21 14 C 12 19, -6 20, -22 15 Z\" fill=\"#ffffff\" stroke=\"#181818\" stroke-width=\"1.2\" stroke-linejoin=\"round\" />\n      <path d=\"M -23 23 C -25 33, -30 43, -28 49 C -26 53, -20 53, -19 48 C -18 42, -20 32, -19 23\" fill=\"#ffffff\" stroke=\"#181818\" stroke-width=\"1.3\" stroke-linecap=\"round\" />\n      <ellipse cx=\"-24\" cy=\"44\" rx=\"1.5\" ry=\"3.5\" fill=\"#d9d9d9\" />\n    </g><g transform=\"translate(261, 204)\">\n      <path d=\"M 26 14 C 30 19, 28 25, 20 24 C 12 23, 6 21, -2 21 C -12 21, -19 18, -21 14 C -12 19, 6 20, 22 15 Z\" fill=\"#ffffff\" stroke=\"#181818\" stroke-width=\"1.2\" stroke-linejoin=\"round\" />\n      <path d=\"M 23 23 C 25 33, 30 43, 28 49 C 26 53, 20 53, 19 48 C 18 42, 20 32, 19 23\" fill=\"#ffffff\" stroke=\"#181818\" stroke-width=\"1.3\" stroke-linecap=\"round\" />\n      <ellipse cx=\"24\" cy=\"44\" rx=\"1.5\" ry=\"3.5\" fill=\"#d9d9d9\" />\n    </g>"};
const ink="#181818";
const line=(d,w=1.6,fill="none")=>`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shapes={
 original:[-18,22,19,20,5],almond:[-16,19,17,17,4],wide:[-24,25,20,23,5],
 narrow:[-11,13,16,17,3],sharp:[-13,14,15,17,3]
};
// Normalized local drawing: outer canthus on the left, tear duct on the right.
// Variants change lid curvature and corner heights, not just iris dimensions.
const customEyes={
 droop:{outer:7,inner:-4,arch:-24,lower:18,peak:-11,rx:17,ry:21,fold:5,lashes:2},
 fox:{outer:-12,inner:6,arch:-16,lower:9,peak:-19,rx:13,ry:15,fold:4,lashes:1},
 hooded:{outer:-1,inner:3,arch:-9,lower:15,peak:-4,rx:15,ry:18,fold:2,lashes:0},
 roundIris:{outer:1,inner:0,arch:-31,lower:27,peak:-3,rx:20,ry:24,fold:6,lashes:3}
};
const round=v=>Math.round(v*100)/100;
C.hasCustomEye=name=>Object.hasOwn(customEyes,name);
C.customEyeArt=function(s,id,side=0,mirror=1){
 const e=customEyes[s.eyeStyle], expr=s.expression, surprise=["surprised","fear"].includes(expr);
 const open=surprise?1.17:expr==="angry"?.72:expr==="happy"?.86:1;
 const o=e.outer+(expr==="sad"?2:0),n=e.inner+(expr==="angry"?6:0);
 const a=round(e.arch*open),b=round(e.lower*(expr==="happy"?.68:1));
 const w=36-6*side,inner=29-7*side,peak=e.peak*(1-side*.4);
 const lid='M-'+w+' '+o+' C-'+(w-5)+' '+(a+3)+' '+peak+' '+(a-4)+' 7 '+a+' Q'+(inner-6)+' '+(a+4)+' '+inner+' '+n;
 const bottom=' Q'+(inner-8)+' '+(b-4)+' 7 '+b+' Q-'+(w-9)+' '+(b+3)+' -'+w+' '+o+'Z';
 const strokeTail=' L-'+(w+6)+' '+(o-3)+' Q-'+(w+1)+' '+(o+2)+' -'+w+' '+o+'Z';
 let glints='';
 for(let i=0;i<e.lashes;i++)glints+=line('M-'+(w-2-i*3)+' '+(o-2-i*2)+' l-'+(5-i)+' -'+(3+i),1.3);
 if(s.eyesClosed){
   const arc=(expr==="happy"?-13:8)+(s.eyeStyle==="hooded"?0:1);
   return line('M-'+w+' '+o+' Q0 '+arc+' '+inner+' '+n,2.5)
     +line('M-'+(w+5)+' '+(o-2)+' Q-'+(w-3)+' '+(o+3)+' -'+(w-11)+' '+round(o*.64+arc*.36),1.6)+glints;
 }
 // Keep pupils clipped to the aperture while looking or changing expression.
 const dx=({left:-7,right:7}[s.gaze]||0)*mirror*(1-.45*side)+side*7;
 const dy={up:-4,down:4}[s.gaze]||0,rx=round(e.rx*(1-.53*side)),ry=e.ry;
 const fill=line(lid+bottom,1.1,"#fffdf9"), mask='<defs><clipPath id="'+id+'"><path d="'+lid+bottom+'"/></clipPath></defs>';
 const iris='<g clip-path="url(#'+id+')"><g transform="translate('+round(dx)+' '+dy+')">'+
   '<ellipse rx="'+rx+'" ry="'+ry+'" fill="url(#irisGrad)" stroke="'+ink+'" stroke-width="1.6"/>'+
   '<ellipse rx="'+round(rx*(surprise?.21:.32))+'" ry="'+round(ry*.48)+'" fill="'+ink+'"/>'+
   '<path d="M-'+round(rx*.61)+' '+round(ry*.56)+' Q0 '+round(ry*.92)+' '+round(rx*.57)+' '+round(ry*.54)+'" fill="none" stroke="#fff" stroke-opacity=".46" stroke-width="1.5"/>'+
   '<ellipse cx="'+round(-rx*.30*mirror)+'" cy="'+round(-ry*.30)+'" rx="'+round(rx*.20)+'" ry="3.2" fill="#fff"/>'+
   '<circle cx="'+round(rx*.42*mirror)+'" cy="2" r="1.55" fill="#fff"/></g></g>';
 const lash=line(lid+' Q'+(inner-8)+' '+(a+7)+' 7 '+(a+3)+' C'+peak+' '+(a-1)+' -'+(w-7)+' '+(a+7)+' -'+w+' '+o+strokeTail,1,ink);
 const crease=line('M-'+(w-9)+' '+(a+1-e.fold)+' Q'+peak+' '+(a-7-e.fold)+' '+(inner-7)+' '+(a+4-e.fold),e.fold===2?1.6:1);
 return mask+fill+iris+lash+glints+crease;
};
function eye(s,i,side=0,dir=1){
 if(C.hasCustomEye(s.eyeStyle)){
   const mirror=i?-1:1;
   return '<g transform="translate('+(i?261:145)+' 204) scale('+mirror+' 1)">'+C.customEyeArt(s,"styled-eye-"+i,side,mirror*dir)+'</g>';
 }
 const [top,bottom,rx,ry,lash]=shapes[s.eyeStyle], x=i?261:145, mirror=i?-1:1;
 const dx=({left:-9,right:9,center:0,up:0,down:0}[s.gaze])*mirror*dir*(1-.5*side)+8*side;
 const dy={up:-5,down:5}[s.gaze]||0;
 const angry=s.expression==="angry", surprise=s.expression==="surprised"||s.expression==="fear";
 const t=angry?top*.47:surprise?top-3:top, b=bottom;
 const inner=angry?5:-5, outline=`M-36 2 C-23 ${t-6}, 9 ${t-5}, 29 ${inner} C20 ${b+4}, -18 ${b+5}, -36 2Z`;
 const id="eye-clip-"+i;
 const closed=s.eyesClosed;
 const upper=`M-36 2 C-23 ${t-6},9 ${t-5},29 ${inner}`;
 const lower=`M-26 ${b*.65} Q0 ${b+6} 23 ${b*.65}`;
 let content;
 if(closed){
   const curve=s.expression==="happy"?-10:s.expression==="angry"?3:12;
   content=line(`M-22 -15 Q1 -22 24 -15`,1.25)+line(`M-38 1 Q0 ${curve*2} 29 1 Q0 ${curve*2+4} -32 6Z`,1.4,ink)+line("M-30 5 l-7 6 M-23 9 l-4 6",1.4);
 }else{
   const rays=Array.from({length:18},(_,n)=>{const a=(n+1)*Math.PI/19;return `<path d="M${Math.cos(a)*rx*.77} ${Math.sin(a)*ry*.77} L${Math.cos(a)*rx*.91} ${Math.sin(a)*ry*.91}"/>`;}).join("");
   content=`<defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs>`+
   line(outline,1.2,"#fff")+
   `<g clip-path="url(#${id})"><g transform="translate(${dx} ${dy}) scale(${1-.55*side} 1)"><ellipse rx="${rx}" ry="${ry}" fill="url(#irisGrad)" stroke="${ink}" stroke-width="1.75"/>
   <g fill="none" stroke="${ink}" stroke-width=".65" opacity=".44">${rays}</g>
   <ellipse rx="${surprise?3.7:5}" ry="${surprise?5.3:8}" fill="${ink}"/>
   <ellipse cx="${-6*mirror}" cy="-5" rx="5" ry="4.5" fill="#fff"/><circle cx="${9*mirror}" cy="-3" r="2.5" fill="#fff"/><circle cy="${ry*.62}" r="1.8" fill="#fff" opacity=".85"/></g></g>`+
   line(`M-43 2 C-27 ${t-8},4 ${t-9},29 ${inner} C7 ${t-3},-21 ${t-1},-32 4 L-28 10 Q-36 5 -43 2Z`,1.1,ink)+
   line(upper,lash*.43)+line(lower,1.65)+line(`M-22 ${b*.8} l-5 5 M-14 ${b*.95} l-3 5`,1.1)+
   line(`M-24 ${t-9} Q1 ${t-14} 24 ${t-8}`,1.35);
 }
 return `<g transform="translate(${x} 204) scale(${mirror} 1)">${content}</g>`;
}
C.renderPerspectiveEye=eye;
const previous=C.variant;
const extraBrows={
 neutral:line("M106 164 Q144 149 183 157",3)+line("M300 164 Q262 149 223 157",3),
 shy:line("M105 174 Q145 151 181 151",3)+line("M301 174 Q261 151 225 151",3),
 fear:brows.surprised
};
const extraMouths={
 neutral:line("M190 305 Q204 303 218 305",2)+line("M200 311 Q204 312 208 311",1),
 shy:line("M191 304 Q203 310 217 302",2)+line("M200 312 Q204 314 210 311",1),
 fear:mouths.surprised
};
function refinedMouth(s,original){
 const ratio={original:1,thin:.78,wide:1.35,full:1.13}[s.mouthStyle];
 let result=mouths[s.expression]||extraMouths[s.expression]||original(s);
 if(s.viseme!=="rest"){
   const poses={a:[16,9],e:[22,5],o:[9,14],m:[15,0]};
   const [w,h]=poses[s.viseme];
   const smile=s.expression==="happy"?-3:s.expression==="angry"?3:0;
   result=`<g transform="translate(204 304)">${h?line(`M-${w} ${smile} Q0 -${h} ${w} ${smile} Q0 ${h*1.8} -${w} ${smile}Z`,2,"#777075")+`<path d="M-${w*.65} ${smile-1} Q0 -${h*.75} ${w*.65} ${smile-1} Q0 ${h*.15} -${w*.65} ${smile-1}Z" fill="#fff"/><ellipse cy="${h*.65}" rx="${w*.45}" ry="${h*.28}" fill="#b5a0a5"/>`:line(`M-${w} ${smile} Q0 2 ${w} ${smile}`,2)}</g>`;
 }
 return `<g transform="translate(204 0) scale(${ratio} 1) translate(-204 0)">${result}</g>`;
}
C.variant=(id,s,original)=>{
 if(id==="eyes")return eye(s,0)+eye(s,1);
 if(["eye-detail","eye-white","brow-detail","mouth-detail"].includes(id))return "";
 if(id==="mouth")return refinedMouth(s,original);
 if(id==="eyebrows"){
   const result=brows[s.expression]||extraBrows[s.expression]||original(s);
   if(s.browStyle==="thick")return `<g stroke-width="2.8">${result.replaceAll('stroke-width="1.6"','stroke-width="3.4"').replaceAll('stroke-width="3"','stroke-width="5.5"')}</g>`;
   if(s.browStyle==="thin")return result.replaceAll('stroke-width="1.6"','stroke-width=".8"').replaceAll('stroke-width="3"','stroke-width="1.4"');
   if(s.browStyle==="straight")return `<g transform="translate(0 158) scale(1 .67) translate(0 -158)">${result}</g>`;
   return result;
 }
 return previous(id,s,original);
};
C.register("expression-effects",66,s=>{
 let effect=effects[s.expression]|| (s.expression==="shy"?effects.happy:"");
 if(s.eyesClosed&&s.expression==="crying")effect=effect.replace(/<g transform="translate\((145|261), 204\)">[\s\S]*?<\/g>/g,"");
 return effect;
});
})(globalThis.SVGCharacter);
