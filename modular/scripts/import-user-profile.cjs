const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
globalThis.SVGCharacter={};require(path.join(root,'src/vector-geometry.js'));
const G=SVGCharacter.vectorGeometry;
const xml=fs.readFileSync(path.join(root,'references/perfil-usuario.svg'),'utf8');
const raw=Array.from(xml.matchAll(/<path\s+d="([\s\S]*?)"/g),m=>m[1]);
const norm=p=>({x:+(p.x/10).toFixed(3),y:+(715-p.y/10).toFixed(3)});
const normalize=cmd=>cmd.map(c=>({type:c.type,points:c.points.map(norm)}));
const paths=raw.map(d=>G.serialize(normalize(G.parse(d))));
const main=normalize(G.parse(raw[0])).slice(0,81);
if(main[80].type!=='Z')throw Error('Contorno inesperado');
const end=i=>main[i].points.at(-1);
const bez=(pts,t)=>{while(pts.length>1)pts=pts.slice(0,-1).map((p,i)=>({x:p.x+(pts[i+1].x-p.x)*t,y:p.y+(pts[i+1].y-p.y)*t}));return pts[0];};
let lo=0,hi=1;
for(let i=0;i<40;i++){let t=(lo+hi)/2;let p=bez([end(37),...main[38].points],t);if(p.x>222.7)lo=t;else hi=t;}
const split=G.split(main,38,(lo+hi)/2);
const first=split[38],second=split[39],q=first.points.at(-1);
const M=p=>({type:'M',points:[p]}),L=p=>({type:'L',points:[p]}),Z={type:'Z',points:[]};
const contourSubs=[];for(const c of normalize(G.parse(raw[0]))){if(c.type==='M')contourSubs.push([]);contourSubs.at(-1).push(c);}
// Retain the little openings inside the lips in the same compound path.
const face=G.serialize([...main.slice(0,25),L(q),second,...main.slice(39,63),L(end(72)),...main.slice(73,80),Z,...contourSubs[14],...contourSubs[29],...contourSubs[31]]);
const neck=G.serialize([M(end(24)),...main.slice(25,38),first,Z,M(end(62)),...main.slice(63,73),Z]);
const faceFill=G.serialize([...main.slice(0,25),{type:'C',points:[{x:282,y:474},{x:343,y:459},end(72)]},...main.slice(73,80),Z]);
const bodyFill=G.serialize([M(end(24)),...main.slice(25,30),{type:'C',points:[{x:188,y:681},{x:184,y:691},{x:180,y:695}]},{type:'C',points:[{x:132,y:718},{x:48,y:722},{x:-25,y:740}]},L({x:-25,y:765}),L({x:625,y:765}),L({x:625,y:712}),{type:'C',points:[{x:575,y:708},{x:504,y:706},end(68)]},...main.slice(69,73),L(end(62)),{type:'C',points:[{x:343,y:459},{x:282,y:474},end(24)]},Z]);
// Fit a cubic to each corresponding section of the original silhouette.
function samples(a,b){
 let out=[];
 for(let i=a;i<=b;i++){
   const c=main[i],start=end(i-1),pts=[start,...c.points];
   for(let j=0;j<12;j++)out.push(bez(pts,j/12));
 }
 out.push(end(b));return out;
}
function fit(pts){
 const lengths=[0];for(let i=1;i<pts.length;i++)lengths.push(lengths.at(-1)+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
 const p=pts[0],q=pts.at(-1);let aa=0,ab=0,bb=0,ax=0,bx=0,ay=0,by=0;
 for(let i=1;i<pts.length-1;i++){
   let t=lengths[i]/lengths.at(-1),u=1-t,A=3*u*u*t,B=3*u*t*t;
   let x=pts[i].x-u**3*p.x-t**3*q.x,y=pts[i].y-u**3*p.y-t**3*q.y;
   aa+=A*A;ab+=A*B;bb+=B*B;ax+=A*x;bx+=B*x;ay+=A*y;by+=B*y;
 }
 const det=aa*bb-ab*ab;if(!det)return [p,q,q,q];
 return [p,{x:(ax*bb-bx*ab)/det,y:(ay*bb-by*ab)/det},{x:(bx*aa-ax*ab)/det,y:(by*aa-ay*ab)/det},q];
}
const segs=[[1,2],[3,10],[11,13],[14,17],[18,18],[19,19],[20,20],[21,22],[23,24]];
const project=p=>[+(204+.94*(392-.64*p.x-204)).toFixed(1),+(12+.64*p.y).toFixed(1)];
let target=[project(end(0))];
for(const [a,b] of segs)target.push(fit(samples(a,b)).slice(1).flatMap(project));
target.push([204+.94*(392-.64*290-204),12+.64*476,204+.94*(392-.64*350-204),12+.64*461,...project(end(72))].map(n=>+n.toFixed(1)));
for(const [a,b] of [[73,76],[77,79]])target.push(fit(samples(a,b)).slice(1).flatMap(project));
const eyeCommands=normalize(G.parse(raw[17])),eyeSub=[];
for(const c of eyeCommands){if(c.type==='M')eyeSub.push([]);eyeSub.at(-1).push(c);}
const data={paths,eyeRim:G.serialize(eyeSub.slice(0,2).flat()),iris:G.serialize(eyeSub.slice(2).flat()),faceRibbon:face,neckRibbon:neck,faceFill,bodyFill,sixty:target};
fs.writeFileSync(path.join(root,'src/components/user-profile-data.js'),'(function(C){\n"use strict";\n// Curves from the SVG supplied by the user. Coordinates use the original drawing space.\nC.userProfileData='+JSON.stringify(data)+';\n})(globalThis.SVGCharacter);\n');
console.log('paths',paths.length,'target segments',target.length,'face chars',face.length,'neck chars',neck.length);
