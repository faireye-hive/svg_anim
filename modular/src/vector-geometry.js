(function(C){
"use strict";
const pt=(x,y)=>({x,y}),add=(a,b)=>pt(a.x+b.x,a.y+b.y),sub=(a,b)=>pt(a.x-b.x,a.y-b.y);
const mix=(a,b,t)=>pt(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
const reflect=(p,c)=>pt(2*c.x-p.x,2*c.y-p.y);
const arity={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};
function arc(start,end,rx,ry,rotation,large,sweep){
 rx=Math.abs(rx);ry=Math.abs(ry);
 if(start.x===end.x&&start.y===end.y)return [];
 if(!rx||!ry)return [{type:"L",points:[end]}];
 const phi=rotation*Math.PI/180,co=Math.cos(phi),si=Math.sin(phi);
 const dx=(start.x-end.x)/2,dy=(start.y-end.y)/2;
 const x=co*dx+si*dy,y=-si*dx+co*dy;
 const lambda=x*x/(rx*rx)+y*y/(ry*ry);
 if(lambda>1){const k=Math.sqrt(lambda);rx*=k;ry*=k;}
 const k=(Boolean(large)===Boolean(sweep)?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*y*y-ry*ry*x*x)/(rx*rx*y*y+ry*ry*x*x)));
 const cxp=k*rx*y/ry,cyp=-k*ry*x/rx;
 const cx=co*cxp-si*cyp+(start.x+end.x)/2,cy=si*cxp+co*cyp+(start.y+end.y)/2;
 const angle=(ux,uy,vx,vy)=>Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);
 const ux=(x-cxp)/rx,uy=(y-cyp)/ry,vx=(-x-cxp)/rx,vy=(-y-cyp)/ry;
 let a=Math.atan2(uy,ux),delta=angle(ux,uy,vx,vy);
 if(!sweep&&delta>0)delta-=2*Math.PI;
 if(sweep&&delta<0)delta+=2*Math.PI;
 const count=Math.ceil(Math.abs(delta)/(Math.PI/2)),step=delta/count,result=[];
 const map=(x,y)=>pt(cx+rx*co*x-ry*si*y,cy+rx*si*x+ry*co*y);
 for(let i=0;i<count;i++){
   const b=a+step,t=4/3*Math.tan(step/4);
   result.push({type:"C",points:[map(Math.cos(a)-t*Math.sin(a),Math.sin(a)+t*Math.cos(a)),
     map(Math.cos(b)+t*Math.sin(b),Math.sin(b)-t*Math.cos(b)),i===count-1?end:map(Math.cos(b),Math.sin(b))]});
   a=b;
 }
 return result;
}
function parse(d){
 const tokens=d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)||[];
 const out=[];let i=0,cmd="",cur=pt(0,0),start=cur,lastC=null,lastQ=null,prev="";
 while(i<tokens.length){
   if(/^[a-zA-Z]$/.test(tokens[i]))cmd=tokens[i++];
   if(!cmd||!Object.hasOwn(arity,cmd.toUpperCase()))throw new Error("Caminho SVG inválido.");
   const c=cmd.toUpperCase(),rel=cmd!==c,n=arity[c];
   if(c==="Z"){out.push({type:"Z",points:[]});cur=start;lastC=lastQ=null;prev=c;cmd="";continue;}
   if(i+n>tokens.length||tokens.slice(i,i+n).some(x=>/^[a-zA-Z]$/.test(x)))throw new Error("Caminho SVG incompleto.");
   const v=tokens.slice(i,i+n).map(Number);i+=n;
   if(v.some(x=>!Number.isFinite(x)||Math.abs(x)>1e7))throw new Error("Coordenada inválida.");
   const p=(j)=>pt(v[j]+(rel?cur.x:0),v[j+1]+(rel?cur.y:0));
   let end,controls=[],type=c;
   if(c==="M"||c==="L"||c==="T"){end=p(0);if(c==="T"){type="Q";controls=[prev==="Q"||prev==="T"?reflect(lastQ,cur):cur];}}
   else if(c==="H"){end=pt(v[0]+(rel?cur.x:0),cur.y);type="L";}
   else if(c==="V"){end=pt(cur.x,v[0]+(rel?cur.y:0));type="L";}
   else if(c==="C"){controls=[p(0),p(2)];end=p(4);}
   else if(c==="S"){type="C";controls=[prev==="C"||prev==="S"?reflect(lastC,cur):cur,p(0)];end=p(2);}
   else if(c==="Q"){controls=[p(0)];end=p(2);}
   else if(c==="A"){end=p(5);out.push(...arc(cur,end,...v.slice(0,5)));cur=end;lastC=lastQ=null;prev=c;continue;}
   out.push({type,points:[...controls,end]});
   lastC=type==="C"?controls[1]:null;lastQ=type==="Q"?controls[0]:null;
   cur=end;if(c==="M"){start=end;cmd=rel?"l":"L";}
   prev=c;
 }
 if(!out.length||out[0].type!=="M")throw new Error("O caminho deve começar com M.");
 return out;
}
const num=n=>String(Math.round(n*1000)/1000);
const serialize=commands=>commands.map(c=>c.type+c.points.map(p=>num(p.x)+" "+num(p.y)).join(" ")).join(" ");
function segments(commands){
 let cur=pt(0,0),start=cur;const result=[];
 for(let i=0;i<commands.length;i++){
   const c=commands[i],end=c.type==="Z"?start:c.points[c.points.length-1];
   if(c.type==="M")start=end;
   else result.push({index:i,type:c.type,start:cur,end,points:c.points});
   cur=end;
 }
 return result;
}
function pointAt(seg,t){
 let p=[seg.start,...(seg.type==="Z"?[seg.end]:seg.points)];
 while(p.length>1)p=p.slice(0,-1).map((v,i)=>mix(v,p[i+1],t));
 return p[0];
}
function nearest(commands,p){
 let best=null;
 for(const seg of segments(commands)){
   for(let j=1;j<40;j++){
     const t=j/40,q=pointAt(seg,t),dist=(q.x-p.x)**2+(q.y-p.y)**2;
     if(!best||dist<best.dist)best={index:seg.index,t,dist};
   }
 }
 return best;
}
function split(commands,index,t){
 const seg=segments(commands).find(s=>s.index===index);if(!seg)return commands;
 let p=[seg.start,...(seg.type==="Z"?[seg.end]:seg.points)],left=[p[0]],right=[p[p.length-1]];
 while(p.length>1){p=p.slice(0,-1).map((v,i)=>mix(v,p[i+1],t));left.push(p[0]);right.unshift(p[p.length-1]);}
 const type=seg.type==="Z"?"L":seg.type;
 const a={type,points:left.slice(1)},b={type,points:right.slice(1)};
 return [...commands.slice(0,index),a,b,...(seg.type==="Z"?[{type:"Z",points:[]}]:[]),...commands.slice(index+1)];
}
function movePoint(commands,ci,pi,next,link=true){
 const c=commands[ci],old=c.points[pi],delta=sub(next,old);
 c.points[pi]=next;
 const endpoint=pi===c.points.length-1;
 if(!link||!endpoint)return;
 if(c.type==="C"||c.type==="Q")c.points[c.points.length-2]=add(c.points[c.points.length-2],delta);
 const following=commands[ci+1];
 if(following&&(following.type==="C"||following.type==="Q"))following.points[0]=add(following.points[0],delta);
}
function removeAnchor(commands,index){
 if(!commands[index]||commands[index].type==="Z")return commands;
 const out=commands.map(c=>({type:c.type,points:c.points.map(p=>({...p}))}));
 if(out[index].type==="M"){
   if(!out[index+1]||out[index+1].type==="Z")return commands;
   const p=out[index+1].points.at(-1);out.splice(index,2,{type:"M",points:[p]});
 }else out.splice(index,1);
 return out;
}
function fromNodes(nodes,closed=false){
 if(!nodes.length)return "";
 const p=n=>pt(n.x,n.y),handle=n=>pt(n.dx||0,n.dy||0);
 const out=[{type:"M",points:[p(nodes[0])]}];
 const edge=(a,b)=>{
   const ah=handle(a),bh=handle(b);
   return ah.x||ah.y||bh.x||bh.y?{type:"C",points:[add(p(a),ah),sub(p(b),bh),p(b)]}:{type:"L",points:[p(b)]};
 };
 for(let i=1;i<nodes.length;i++)out.push(edge(nodes[i-1],nodes[i]));
 if(closed&&nodes.length>2){const e=edge(nodes.at(-1),nodes[0]);if(e.type==="C")out.push(e);out.push({type:"Z",points:[]});}
 return serialize(out);
}
C.vectorGeometry={parse,serialize,segments,pointAt,nearest,split,movePoint,removeAnchor,fromNodes};
})(globalThis.SVGCharacter);
