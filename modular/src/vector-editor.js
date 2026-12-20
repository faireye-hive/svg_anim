(function(C){
"use strict";
const storageKey="svg-studio-vector-draft-v1";
C.readVectorDraft=()=>{try{const raw=globalThis.localStorage.getItem(storageKey);return raw?C.validate(JSON.parse(raw)):null;}catch(_){return null;}};
C.writeVectorDraft=s=>{try{if(s&&(s.vectorEdits.length||s.vectorOffsets.length))globalThis.localStorage.setItem(storageKey,JSON.stringify(s));else globalThis.localStorage.removeItem(storageKey);return true;}catch(_){return false;}};
C.bindVectorEditor=(engine,$,update)=>{
 const G=C.vectorGeometry,parts=C.vectorParts,ns="http://www.w3.org/2000/svg";
 const stage=$("vector-stage"),panel=$("vector-workspace"),main=$("studio-workspace"),partSelect=$("vector-part"),pathSelect=$("vector-path");
 const el=id=>$("vector-"+id),make=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
 const clone=v=>JSON.parse(JSON.stringify(v));
 const layerLabels={"hair-back":"Cabelo atrás","hair-front":"Cabelo à frente","hair-back-detail":"Detalhes do cabelo","hair-front-detail":"Detalhes do cabelo","face":"Contorno","face-detail":"Detalhes do rosto","eyes":"Olhos","eye-white":"Parte branca","eye-detail":"Detalhes dos olhos","eyebrows":"Sobrancelhas","brow-detail":"Detalhes das sobrancelhas","nose":"Nariz","nose-detail":"Detalhes do nariz","mouth":"Boca","mouth-detail":"Detalhes da boca","ears":"Orelhas","ear-detail":"Detalhes das orelhas","turned-ear":"Orelha lateral","neck":"Contorno do corpo","neck-detail":"Detalhes do pescoço","turned-neck":"Pescoço lateral","clothing":"Roupa","expression-effects":"Expressão"};
 let part="face",mode="select",selection="",entries=[],scene=null,overlay=null,base=null;
 const selectedKeys=new Set();
 let reference=null,refSize=null,nodes=[],drag=null,activeAnchor=null,hover=null,undo=[],redo=[],open=false;
 let view={zoom:1,dx:0,dy:0};
 const hint=t=>{el("hint").textContent=t;};
 const state=()=>engine.state;
 const keyOf=(layer,index,added)=>added?"a:"+added:layer+":"+index;
 const group=(root,layer)=>root?.querySelector('[data-component="'+layer+'"]');
 const allPaths=g=>g?Array.from(g.querySelectorAll("path")):[];
 function layerFor(partName){return parts[partName].target;}
 function keyEdit(entry,s=state()){
   return (s.vectorEdits||[]).find(e=>e.layer===entry.layer&&e.scope===C.vectorScope(entry.layer,s)
     &&(entry.added?e.added===entry.added:e.added===undefined&&e.index===entry.index));
 }
 function listPaths(){
   entries=[];
   for(const layer of parts[part].layers){
     const g=group(scene,layer),original=allPaths(group(base,layer));
     allPaths(g).forEach((path,index)=>{
       if(path.closest("defs,clipPath,mask,pattern,marker,symbol"))return;
       const added=path.getAttribute("data-vector-added");
       if(added){
         const e=state().vectorEdits.find(v=>v.added===added);
         if(!e||e.part!==part)return;
       }
       const d=path.getAttribute("d");if(!d)return;
       try{G.parse(d);}catch(_){return;}
       entries.push({layer,index,added,key:keyOf(layer,index,added),path,
         original:added?null:C.vectorHash(original[index]?.getAttribute("d")||"")});
     });
   }
   pathSelect.replaceChildren();
   const empty=document.createElement("option");empty.value="";empty.textContent="Escolha uma linha";pathSelect.appendChild(empty);
   for(const e of entries){
     const option=document.createElement("option");option.value=e.key;
     option.dataset.label=(e.added?"Nova linha":(layerLabels[e.layer]||e.layer)+" · linha "+(e.index+1));pathSelect.appendChild(option);
   }
   const available=new Set(entries.map(e=>e.key));
   for(const key of selectedKeys)if(!available.has(key))selectedKeys.delete(key);
   if(!selectedKeys.has(selection))selection=Array.from(selectedKeys).at(-1)||"";
   reflectSelection();
 }
 function matrix(from,to){
   const a=from.getScreenCTM(),b=to.getScreenCTM();
   return a&&b?b.inverse().multiply(a):new DOMMatrix();
 }
 const transform=(p,m)=>{const q=new DOMPoint(p.x,p.y).matrixTransform(m);return {x:q.x,y:q.y};};
 const screenTo=(p,target)=>transform(p,target.getScreenCTM().inverse());
 const eventPoint=e=>({x:e.clientX,y:e.clientY});
 const rootPoint=e=>screenTo(eventPoint(e),scene);
 const selected=()=>selectedKeys.size===1?entries.find(e=>e.key===selection):null;
 function reflectSelection(){
   const add=el("add-lines").checked;
   pathSelect.options[0].textContent=add?"Adicionar ou remover uma linha":"Escolha uma linha";
   for(const option of Array.from(pathSelect.options).slice(1))
     option.textContent=(selectedKeys.has(option.value)?"✓ ":"")+option.dataset.label;
   pathSelect.value=add?"":selection;
   const count=selectedKeys.size;
   el("selection-count").textContent=count===1?"1 linha selecionada":count+" linhas selecionadas";
 }
 function setSelection(key="",toggle=false){
   if(!toggle)selectedKeys.clear();
   if(key){
     if(toggle&&selectedKeys.has(key))selectedKeys.delete(key);
     else selectedKeys.add(key);
   }
   selection=selectedKeys.has(key)?key:(Array.from(selectedKeys).at(-1)||"");
   activeAnchor=null;
 }
 function pathDragItems(){
   return entries.filter(e=>selectedKeys.has(e.key)).map(entry=>{
     const old=keyEdit(entry),path=entry.path,offset=old?.offset||{x:0,y:0};
     // The screen CTM includes the existing offset. Only its inverse's linear
     // part affects a delta; this also accounts for zoom and nested scale/flip.
     return {entry,old,offset,inverse:path.getScreenCTM().inverse(),base:path.getAttribute("transform")};
   });
 }
 function pathMotion(d,e,preview=false){
   const dx=e.clientX-d.screen.x,dy=e.clientY-d.screen.y;
   const moved=Math.hypot(dx,dy)>=3,round=n=>Math.round(n*10000)/10000;
   const positions=d.items.map(item=>{
     const {inverse:m,offset}=item;
     return moved?{x:round(offset.x+m.a*dx+m.c*dy),y:round(offset.y+m.b*dx+m.d*dy)}:offset;
   });
   if(preview){
     d.items.forEach(({entry,base,offset},i)=>{
       const {x,y}=positions[i],t=C.vectorPathTransform(base,round(x-offset.x),round(y-offset.y));
       if(t)entry.path.setAttribute("transform",t);else entry.path.removeAttribute("transform");
     });
     drawOverlay();
   }else if(moved&&positions.some((o,i)=>o.x!==d.items[i].offset.x||o.y!==d.items[i].offset.y)){
     const replacements=new Map(),added=[];
     d.items.forEach(({entry,old},i)=>{
       const edit=makeEdit(entry,entry.path.getAttribute("d"),{offset:positions[i]});
       if(old)replacements.set(old,edit);else added.push(edit);
     });
     return commit([...state().vectorEdits.map(e=>replacements.get(e)||e),...added]);
   }
   return false;
 }
 function cancelDrag(){
   if(!drag)return;
   const d=drag;drag=null;delete stage.dataset.dragging;
   if(stage.hasPointerCapture(d.pointerId))stage.releasePointerCapture(d.pointerId);
   if(d.type==="part"||d.type==="point"||d.type==="paths")render();
 }
 function selectedBounds(){
   if(el("hide-character").checked)return null;
   const corners=[];
   for(const layer of parts[part].layers){
     const g=group(scene,layer);
     if(!g?.childElementCount)continue;
     const b=g.getBBox(),m=matrix(g,scene);
     if(!b.width&&!b.height)continue;
     for(const x of [b.x,b.x+b.width])for(const y of [b.y,b.y+b.height])
       corners.push(transform({x,y},m));
   }
   if(!corners.length)return null;
   const xs=corners.map(p=>p.x),ys=corners.map(p=>p.y),pad=pointRadius()*1.6;
   const x=Math.min(...xs)-pad,y=Math.min(...ys)-pad;
   return {x,y,width:Math.max(...xs)-x+pad,height:Math.max(...ys)-y+pad};
 }
 function beginDrag(e,details){
   drag={...details,pointerId:e.pointerId};
   stage.setPointerCapture(e.pointerId);
 }
 function partDelta(d,e){
   if(Math.hypot(e.clientX-d.screen.x,e.clientY-d.screen.y)<3)return {x:0,y:0};
   const next=transform(eventPoint(e),d.inverse);
   return {x:next.x-d.start.x,y:next.y-d.start.y};
 }
 function previewPart(d,e){
   const {x,y}=partDelta(d,e);
   const offsets=new Map(C.translateVectorPart(d.part,state(),x,y).map(e=>[e.scope,e]));
   for(const [layer,g] of d.groups){
     const pos=offsets.get(C.vectorOffsetScope(layer,state()));
     if(pos)g.setAttribute("transform",`translate(${pos.x} ${pos.y})`);
     else g.removeAttribute("transform");
   }
   drawOverlay();
 }
 function movePart(dx,dy){
   if(!dx&&!dy)return false;
   const vectorOffsets=C.translateVectorPart(part,state(),dx,dy);
   if(JSON.stringify(vectorOffsets)===JSON.stringify(state().vectorOffsets))return false;
   return commit({vectorOffsets});
 }
 function setMode(next){
   cancelDrag();mode=next;stage.dataset.mode=mode;
   if(next!=="draw"){nodes=[];hover=null;}
   for(const name of ["select","move","draw","insert","pan"])el(name).setAttribute("aria-pressed",String(name===next));
   hint(next==="pan"?"Arraste a tela para mover a área visível.":next==="draw"?"Clique para criar pontos. Arraste ao criar um ponto para formar uma curva. Enter ou Concluir linha termina.":next==="insert"?"Clique perto da linha selecionada para inserir um ponto.":next==="move"?"Arraste a moldura para mover a peça inteira. Setas movem aos poucos.":"Selecione linhas com Shift + clique ou pela lista. Arraste uma linha marcada para mover a seleção.");
   buttons();drawOverlay();if(next==="draw"||next==="insert"||next==="pan"||next==="move")stage.focus();
 }
 function buttons(){
   el("undo").disabled=!undo.length;el("redo").disabled=!redo.length;
   el("finish").disabled=mode!=="draw"||nodes.length<2;
   el("cancel").disabled=mode==="select";
   el("insert").disabled=!selected()||mode==="draw";
   el("delete-path").disabled=!selected();
   el("delete-point").disabled=!selected()||activeAnchor===null;
   el("style").disabled=!selected();
 }
 function referenceLayer(){
   if(!reference||!refSize||!scene)return;
   const b=scene.viewBox.baseVal,scale=Number(el("ref-scale").value)/100;
   const fit=Math.min(b.width/refSize.w,b.height/refSize.h),w=refSize.w*fit*scale,h=refSize.h*fit*scale;
   const image=make("image",{href:reference,x:b.x+(b.width-w)/2+Number(el("ref-x").value),
     y:b.y+(b.height-h)/2+Number(el("ref-y").value),width:w,height:h,
     opacity:Number(el("ref-opacity").value)/100,preserveAspectRatio:"none","pointer-events":"none"});
   if(el("ref-mirror").checked)image.setAttribute("transform","translate("+(2*b.x+b.width+2*Number(el("ref-x").value))+" 0) scale(-1 1)");
   image.setAttribute("data-vector-reference","");
   const bg=Array.from(scene.children).find(n=>n.localName==="rect");
   if(bg)bg.remove();
   scene.insertBefore(image,Array.from(scene.children).find(n=>n.localName==="g")||null);
 }
 function applyView(){
   if(!scene)return;
   const b=scene._originalBounds;if(!b)return;
   const w=b.w/view.zoom,h=b.h/view.zoom;
   scene.setAttribute("viewBox",[b.x+(b.w-w)/2+view.dx,b.y+(b.h-h)/2+view.dy,w,h].join(" "));
   el("zoom-value").textContent=Math.round(view.zoom*100)+"%";
   drawOverlay();
 }
 function render(){
   if(!open)return;
   const s=state();
   stage.innerHTML=C.renderSVG(s,"vector-");
   scene=stage.querySelector("svg");
   const doc=new DOMParser().parseFromString(C.renderSVG({...s,vectorEdits:[]},"vector-"),"image/svg+xml");
   base=doc.documentElement;
   const b=scene.viewBox.baseVal;scene._originalBounds={x:b.x,y:b.y,w:b.width,h:b.height};
   referenceLayer();
   const hidden=el("hide-character").checked;
   for(const g of scene.querySelectorAll("[data-component]")){
     if(hidden)g.setAttribute("opacity","0");
     else if(el("focus-part").checked&&!parts[part].layers.includes(g.getAttribute("data-component")))g.setAttribute("opacity",".16");
     else if(reference)g.setAttribute("opacity",".75");
   }
   listPaths();overlay=make("g",{"data-vector-overlay":"","pointer-events":"none"});scene.appendChild(overlay);
   el("yaw").value=String(s.headYaw);el("yaw-value").textContent=s.headYaw+"°";
   applyView();buttons();
 }
 function pointRadius(){
   const m=scene.getScreenCTM();return 5/Math.max(.05,Math.hypot(m.a,m.b));
 }
 function drawOverlay(){
   if(!scene||!overlay)return;
   overlay.replaceChildren();
   const r=pointRadius(),stroke=r*.36;
   const append=(tag,attrs)=>{const n=make(tag,attrs);overlay.appendChild(n);return n;};
   const line=(a,b)=>append("line",{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:"#5776b8","stroke-width":stroke,"stroke-dasharray":r*.8+" "+r*.6});
   const dot=(p,attrs={})=>append("circle",{cx:p.x,cy:p.y,r,fill:"#fff",stroke:"#345baf","stroke-width":stroke,...attrs});
   if(el("hide-character").checked){
     for(const p of scene.querySelectorAll("[data-vector-added]")){
       const copy=p.cloneNode(true),m=matrix(p,scene);copy.setAttribute("transform","matrix("+[m.a,m.b,m.c,m.d,m.e,m.f].join(" ")+")");copy.setAttribute("pointer-events","none");overlay.appendChild(copy);
     }
   }
   if(mode==="move"){
     const bounds=selectedBounds();
     if(bounds)append("rect",{...bounds,"data-move-frame":"",fill:"#5075ce","fill-opacity":".07",
       stroke:"#345baf","stroke-width":stroke*1.4,"stroke-dasharray":r+" "+r*.65,rx:r*.6,"pointer-events":"all"});
     return;
   }
   if(mode!=="draw"){
     for(const entry of entries){
       if(!selectedKeys.has(entry.key))continue;
       const m=matrix(entry.path,scene);
       append("path",{d:entry.path.getAttribute("d"),fill:"none",stroke:"#5075ce",
         "stroke-width":"3","stroke-dasharray":"5 3","vector-effect":"non-scaling-stroke",
         transform:"matrix("+[m.a,m.b,m.c,m.d,m.e,m.f].join(" ")+")","data-selected-line":entry.key,
         "pointer-events":mode==="select"?"stroke":"none"});
     }
   }
   const entry=selected();
   if(mode!=="draw"&&entry&&drag?.type!=="paths"){
     let cmds;try{cmds=G.parse(entry.path.getAttribute("d"));}catch(_){return;}
     const m=matrix(entry.path,scene),map=p=>transform(p,m);
     for(const seg of G.segments(cmds)){
       if(seg.type==="C"){line(map(seg.start),map(seg.points[0]));line(map(seg.end),map(seg.points[1]));}
       if(seg.type==="Q"){line(map(seg.start),map(seg.points[0]));line(map(seg.end),map(seg.points[0]));}
     }
     cmds.forEach((cmd,ci)=>cmd.points.forEach((p,pi)=>{
       const endpoint=pi===cmd.points.length-1;
       dot(map(p),{"data-handle":ci+":"+pi,fill:endpoint?(activeAnchor===ci?"#ffd175":"#fff"):"#a6c3ff",r:endpoint?r:r*.75,"pointer-events":"all"});
     }));
   }
   if(mode==="draw"&&nodes.length){
     let d=G.fromNodes(nodes,false);
     if(hover){const last=nodes.at(-1);line(last,hover);}
     append("path",{d,fill:"none",stroke:el("stroke").value,"stroke-width":Math.max(1,Number(el("width").value)||2),"stroke-linecap":"round"});
     for(const n of nodes){
       if(n.dx||n.dy){line({x:n.x-n.dx,y:n.y-n.dy},{x:n.x+n.dx,y:n.y+n.dy});dot({x:n.x+n.dx,y:n.y+n.dy},{r:r*.65,fill:"#a6c3ff"});}
       dot(n);
     }
   }
 }
 const snapshot=()=>clone({vectorEdits:state().vectorEdits,vectorOffsets:state().vectorOffsets});
 function commit(edits,history=true){
   const before=history?snapshot():null;
   try{update(Array.isArray(edits)?{vectorEdits:edits}:edits);}catch(e){hint(e.message);return false;}
   if(history){undo.push(before);if(undo.length>100)undo.shift();redo=[];}
   const saved=C.writeVectorDraft(state());render();
   if(!saved)hint("Alterações aplicadas. Salve o projeto JSON para guardá-las.");
   return true;
 }
 function makeEdit(entry,d,style={}){
   const old=keyEdit(entry),scope=C.vectorScope(entry.layer,state());
   return entry.added?{...old,d,...style}:{...old,layer:entry.layer,scope,index:entry.index,original:entry.original,d,...style};
 }
 function replaceEdit(entry,d,style={}){
   const edits=state().vectorEdits,old=keyEdit(entry),next=makeEdit(entry,d,style);
   return old?edits.map(e=>e===old?next:e):[...edits,next];
 }
 function selectEntry(key,toggle=false){
   setSelection(key,toggle);reflectSelection();
   const e=selected();if(e){
     const style=getComputedStyle(e.path);
     const toHex=v=>{const m=v.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);return m?"#"+m.slice(1,4).map(n=>Number(n).toString(16).padStart(2,"0")).join(""):null;};
     const stroke=toHex(style.stroke),fill=toHex(style.fill);
     if(stroke)el("stroke").value=stroke;
     el("fill-enabled").checked=Boolean(fill&&style.fill!=="none");
     if(fill)el("fill").value=fill;
     const w=parseFloat(style.strokeWidth);if(Number.isFinite(w))el("width").value=String(Math.min(30,w));
   }
   drawOverlay();buttons();
 }
 function finish(closed=false){
   if(mode!=="draw"||nodes.length<2)return;
   closed=closed||el("fill-enabled").checked;
   const layer=layerFor(part),offset=C.vectorOffset(layer,state());
   const localNodes=offset?nodes.map(n=>({...n,x:n.x-offset.x,y:n.y-offset.y})):nodes;
   const d=G.fromNodes(localNodes,closed),id="v"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
   const item={layer,scope:C.vectorScope(layer,state()),added:id,part,d,stroke:el("stroke").value,
     fill:closed&&el("fill-enabled").checked?el("fill").value:"none",width:Math.max(0,Math.min(30,Number(el("width").value)||0))};
   setSelection("a:"+id);nodes=[];setMode("select");commit([...state().vectorEdits,item]);selectEntry("a:"+id);hint("Linha criada.");
 }
 function openEditor(){
   open=true;main.hidden=true;panel.hidden=false;render();setMode("select");stage.focus();
 }
 function closeEditor(){
   cancelDrag();open=false;panel.hidden=true;main.hidden=false;nodes=[];scene=null;overlay=null;
   C.writeVectorDraft(state());$("vector-open").focus();
 }
 $("vector-open").addEventListener("click",openEditor);el("close").addEventListener("click",closeEditor);
 for(const [key,value] of Object.entries(parts)){
   const o=document.createElement("option");o.value=key;o.textContent=value.label;partSelect.appendChild(o);
 }
 partSelect.value=part;
 partSelect.addEventListener("change",()=>{
   cancelDrag();part=partSelect.value;setSelection();
   setMode(mode==="move"?"move":"select");render();
 });
 pathSelect.addEventListener("change",()=>selectEntry(pathSelect.value,el("add-lines").checked));
 el("add-lines").addEventListener("change",reflectSelection);
 el("select").addEventListener("click",()=>setMode("select"));
 el("move").addEventListener("click",()=>setMode("move"));
 el("pan").addEventListener("click",()=>setMode("pan"));
 el("zoom").addEventListener("input",()=>{view.zoom=Number(el("zoom").value)/100;applyView();});
 el("zoom-reset").addEventListener("click",()=>{view={zoom:1,dx:0,dy:0};el("zoom").value="100";applyView();});
 el("draw").addEventListener("click",()=>setMode("draw"));
 el("insert").addEventListener("click",()=>setMode("insert"));
 el("finish").addEventListener("click",()=>finish());
 el("cancel").addEventListener("click",()=>setMode("select"));
 el("yaw").addEventListener("input",()=>{cancelDrag();setSelection();update({headYaw:Number(el("yaw").value)});render();});
 for(const id of ["ref-opacity","ref-scale","ref-x","ref-y","ref-mirror","hide-character","focus-part"])
   el(id).addEventListener("input",()=>{cancelDrag();render();});
 el("load-reference-view").addEventListener("click",()=>{
   const view=el("reference-view").value,url=C.referenceViews?.[view];
   if(!url){hint("Escolha uma vista da folha.");return;}
   reference=url;refSize={w:400,h:500};
   el("ref-scale").value="100";el("ref-x").value="0";el("ref-y").value="0";
   el("ref-opacity").value="75";el("ref-mirror").checked=state().headYaw>0;
   el("hide-character").checked=false;setSelection();
   cancelDrag();
   const angle=view==="user"?90:Number(view);
   update({headYaw:(state().headYaw>0?1:-1)*angle});render();
   hint(view==="user"?"Seu SVG lateral carregado.":"Vista de "+view+"° carregada. Oculte o personagem para traçar sobre a folha.");
 });
 el("reference").addEventListener("change",async e=>{
   const file=e.target.files[0];if(!file)return;
   try{
     if(!file.type.startsWith("image/")||file.size>20*1024*1024)throw new Error("Escolha uma imagem de até 20 MB.");
     const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
     const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url;});
     reference=url;refSize={w:img.naturalWidth,h:img.naturalHeight};el("reference-view").value="";render();hint("Referência carregada.");
   }catch(err){hint(err.message||"Não foi possível abrir a imagem.");}
   finally{e.target.value="";}
 });
 el("clear-reference").addEventListener("click",()=>{reference=null;refSize=null;el("reference-view").value="";render();});
 el("undo").addEventListener("click",()=>{
   if(!undo.length)return;redo.push(snapshot());setSelection();setMode("select");commit(undo.pop(),false);
 });
 el("redo").addEventListener("click",()=>{
   if(!redo.length)return;undo.push(snapshot());setSelection();setMode("select");commit(redo.pop(),false);
 });
 el("delete-path").addEventListener("click",()=>{
   const e=selected();if(!e)return;
   const old=keyEdit(e),edits=e.added?state().vectorEdits.filter(v=>v!==old):replaceEdit(e,"M0 0",{stroke:"none",fill:"none"});
   setSelection();commit(edits);hint("Linha excluída. Use Desfazer para recuperá-la.");
 });
 el("delete-point").addEventListener("click",()=>{
   const e=selected();if(!e||activeAnchor===null)return;
   const cmds=G.parse(e.path.getAttribute("d")),next=G.removeAnchor(cmds,activeAnchor);
   activeAnchor=null;commit(replaceEdit(e,G.serialize(next)));
 });
 el("style").addEventListener("click",()=>{
   const e=selected();if(!e)return;
   const width=Math.max(0,Math.min(30,Number(el("width").value)||0));
   commit(replaceEdit(e,e.path.getAttribute("d"),{stroke:el("stroke").value,fill:el("fill-enabled").checked?el("fill").value:"none",width}));
 });
 el("save").addEventListener("click",()=>{
   const url=URL.createObjectURL(new Blob([engine.exportJSON()],{type:"application/json"}));
   const a=document.createElement("a");a.href=url;a.download="personagem-editado.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 });
 stage.addEventListener("pointerdown",e=>{
   if(!open||!scene||drag||e.button!==0)return;
   const handle=e.target.closest?.("[data-handle]");
   if(mode==="move"){
     if(!e.target.closest?.("[data-move-frame]"))return;
     e.preventDefault();stage.focus();
     const groups=new Map(parts[part].layers.map(layer=>[layer,group(scene,layer)]).filter(([,g])=>g));
     beginDrag(e,{type:"part",part,groups,screen:eventPoint(e),start:rootPoint(e),inverse:scene.getScreenCTM().inverse()});
     stage.dataset.dragging="";return;
   }
   if(mode==="pan"){
     beginDrag(e,{type:"pan",start:rootPoint(e),inverse:scene.getScreenCTM().inverse(),dx:view.dx,dy:view.dy});return;
   }
   if(mode==="draw"){
     if(e.detail>1)return;
     const p=rootPoint(e);
     if(nodes.length>2){
       const m=scene.getScreenCTM(),first=transform(nodes[0],m);
       if(Math.hypot(first.x-e.clientX,first.y-e.clientY)<12){finish(true);return;}
     }
     nodes.push({...p,dx:0,dy:0});beginDrag(e,{type:"new",start:p});
     buttons();drawOverlay();return;
   }
   const entry=selected();
   if(mode==="insert"&&entry){
     const p=screenTo(eventPoint(e),entry.path),cmds=G.parse(entry.path.getAttribute("d")),n=G.nearest(cmds,p);
     if(n&&n.dist<900){const next=G.split(cmds,n.index,n.t);activeAnchor=n.index;setMode("select");commit(replaceEdit(entry,G.serialize(next)));}
     else hint("Clique mais perto da linha selecionada.");
     return;
   }
   if(handle&&entry&&!e.shiftKey){
     const [ci,pi]=handle.getAttribute("data-handle").split(":").map(Number),cmds=G.parse(entry.path.getAttribute("d"));
     activeAnchor=pi===cmds[ci].points.length-1?ci:null;
     beginDrag(e,{type:"point",entry,cmds,ci,pi});buttons();drawOverlay();return;
   }
   const outlineKey=e.target.closest?.("[data-selected-line]")?.getAttribute("data-selected-line");
   const path=e.target.closest?.("path"),g=path?.closest("[data-component]");
   if(outlineKey||g){
     const layer=g?.getAttribute("data-component");
     if(g&&el("lock-part").checked&&!parts[part].layers.includes(layer))return;
     const added=path.getAttribute("data-vector-added"),key=outlineKey||keyOf(layer,allPaths(g).indexOf(path),added);
     let nextPart=part;
     if(g&&!parts[part].layers.includes(layer))nextPart=Object.keys(parts).find(k=>parts[k].layers.includes(layer))||part;
     if(nextPart!==part){
       if(e.shiftKey)return;
       part=nextPart;partSelect.value=part;setSelection();
       if(el("focus-part").checked)render();else listPaths();
     }
     if(e.shiftKey){selectEntry(key,true);return;}
     if(mode==="select"&&selectedKeys.has(key)){
       const items=pathDragItems();
       if(!items.length)return;
       e.preventDefault();stage.focus();beginDrag(e,{type:"paths",items,screen:eventPoint(e)});
       stage.dataset.dragging="";return;
     }
     if(entries.some(e=>e.key===key))selectEntry(key);
   }else if(!el("lock-part").checked&&!handle)selectEntry("");
 });
 stage.addEventListener("pointermove",e=>{
   if(!scene||(drag&&drag.pointerId!==e.pointerId))return;
   if(drag?.type==="part"){previewPart(drag,e);return;}
   if(drag?.type==="paths"){pathMotion(drag,e,true);return;}
   if(drag?.type==="pan"){
     const p=transform(eventPoint(e),drag.inverse);
     view.dx=drag.dx+drag.start.x-p.x;view.dy=drag.dy+drag.start.y-p.y;applyView();return;
   }
   if(drag?.type==="new"){
     const p=rootPoint(e),n=nodes.at(-1);
     if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>2){n.dx=p.x-drag.start.x;n.dy=p.y-drag.start.y;}
     drawOverlay();return;
   }
   if(drag?.type==="point"){
     const p=screenTo(eventPoint(e),drag.entry.path);
     G.movePoint(drag.cmds,drag.ci,drag.pi,p);drag.entry.path.setAttribute("d",G.serialize(drag.cmds));drawOverlay();return;
   }
   if(mode==="draw"&&nodes.length){hover=rootPoint(e);drawOverlay();}
 });
 function endDrag(e,cancel=false){
   if(!drag||drag.pointerId!==e.pointerId)return;
   const d=drag;drag=null;delete stage.dataset.dragging;
   // Pointer moves may be coalesced or arrive after scrolling. Use the final
   // pointer position for a new node's handle, including a plain click.
   if(d.type==="new"&&!cancel&&scene&&nodes.length){
     const p=rootPoint(e),n=nodes.at(-1),dx=p.x-d.start.x,dy=p.y-d.start.y;
     n.dx=Math.hypot(dx,dy)>2?dx:0;n.dy=Math.hypot(dx,dy)>2?dy:0;drawOverlay();
   }
   if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
   if(d.type==="part"){
     if(cancel){render();return;}
     const {x,y}=partDelta(d,e);
     if(!movePart(x,y))render();
   }
   if(d.type==="paths"){
     if(cancel||!pathMotion(d,e))render();
   }
   if(d.type==="point"){
     if(cancel){render();return;}
     commit(replaceEdit(d.entry,G.serialize(d.cmds)));
   }
 }
 stage.addEventListener("pointerup",e=>endDrag(e));stage.addEventListener("pointercancel",e=>endDrag(e,true));
 stage.addEventListener("lostpointercapture",e=>endDrag(e,true));
 stage.addEventListener("dblclick",e=>{if(mode==="draw"){e.preventDefault();finish();}});
 document.addEventListener("keydown",e=>{
   if(!open||/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName))return;
   if(e.key==="Enter"&&mode==="draw"){e.preventDefault();finish();}
   if(e.key==="Escape")setMode("select");
   const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
   if(mode==="move"&&e.target===stage&&!drag&&Object.hasOwn(arrows,e.key)&&selectedBounds()){
     e.preventDefault();const step=e.shiftKey?10:1,[dx,dy]=arrows[e.key];movePart(dx*step,dy*step);
   }
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();el(e.shiftKey?"redo":"undo").click();}
   if((e.key==="Delete"||e.key==="Backspace")&&activeAnchor!==null){e.preventDefault();el("delete-point").click();}
 });
};
})(globalThis.SVGCharacter);
