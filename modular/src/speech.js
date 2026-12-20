(function(C){
"use strict";
const pose=C.mouthPoses;
const keys=Object.keys(pose.rest);
function mix(a,b,t){const p={};for(const k of keys)p[k]=a[k]+(b[k]-a[k])*t;return p;}
function clamp(v,min=0,max=1){return Math.max(min,Math.min(max,v));}
// An approximate, language-independent viseme estimate from the amplitude
// envelope, low/high spectral balance, and zero-crossing rate.
C.estimateSpeech=function(time,freq,sampleRate){
 let power=0,crossings=0;
 for(let i=0;i<time.length;i++){const x=(time[i]-128)/128;power+=x*x;if(i>0&&(time[i]>=128)!==(time[i-1]>=128))crossings++;}
 const rms=Math.sqrt(power/time.length);
 const strength=clamp((rms-.012)/.15);
 if(strength<.035)return {target:pose.m,strength:0};
 let low=0,mid=0,high=0;
 const bin=sampleRate/(freq.length*2);
 for(let i=0;i<freq.length;i++){
   const hz=i*bin,v=freq[i]/255;
   if(hz>=120&&hz<650)low+=v*v;
   else if(hz<2500&&hz>=650)mid+=v*v;
   else if(hz<6500&&hz>=2500)high+=v*v;
 }
 const total=low+mid+high+.0001;
 let target;
 if(high/total>.43||crossings/time.length>.20)target=pose.s;
 else if(low/total>.50&&mid/total<.36)target=pose.o;
 else if(mid/total>.54)target=pose.e;
 else target=pose.a;
 return {target,strength};
};
C.bindSpeech=function(engine,$){
 const player=$("speech-audio"),file=$("speech-file"),play=$("speech-play"),stop=$("speech-stop"),demo=$("talk"),status=$("speech-status");
 if(!player||!file||!play||!stop||!demo)return;
 let context,source,analyser,time,freq,objectURL=null,mode=null,raf=0,current=pose.rest,started=0,lastTime=0;
 const sequence=["m","a","l","e","i","m","o","u","f","a","s","e","rest"];
 const duration=[95,175,100,150,120,85,180,130,110,170,100,160,230];
 function draw(p,active){
   const node=engine.container.querySelector('[data-component="mouth"]');
   if(node)node.innerHTML=C.mouthFrame(engine.state,p,active);
 }
 function restore(){
   cancelAnimationFrame(raf);raf=0;mode=null;demo.textContent="Simular fala";current=pose.rest;engine.render();
 }
 function halt(){
   if(!player.paused)player.pause();
   restore();stop.disabled=true;play.disabled=!objectURL;
 }
 function loop(now){
   if(!mode)return;
   if(C.isSheetFront(engine.state)){halt();return;}
   let target,strength=1;
   if(mode==="audio"){
     if(player.paused||player.ended){restore();return;}
     analyser.getByteTimeDomainData(time);analyser.getByteFrequencyData(freq);
     const info=C.estimateSpeech(time,freq,context.sampleRate);target=info.target;strength=info.strength;
     target=mix(pose.m,target,Math.max(.08,strength));
   }else{
     let elapsed=(now-started)%duration.reduce((a,b)=>a+b,0),i=0;
     while(elapsed>=duration[i]&&i<duration.length-1){elapsed-=duration[i];i++;}
     target=pose[sequence[i]];
   }
   const dt=Math.min(60,now-(lastTime||now-16));lastTime=now;
   current=mix(current,target,1-Math.exp(-dt/48));
   draw(current,true);
   raf=requestAnimationFrame(loop);
 }
 function begin(next){
   cancelAnimationFrame(raf);mode=next;started=performance.now();lastTime=0;current=pose.rest;
   stop.disabled=false;raf=requestAnimationFrame(loop);
 }
 async function prepare(){
   if(!context){
     const AudioCtx=window.AudioContext||window.webkitAudioContext;
     if(!AudioCtx)throw Error("Este navegador não oferece Web Audio.");
     context=new AudioCtx();analyser=context.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.5;
     source=context.createMediaElementSource(player);source.connect(analyser);analyser.connect(context.destination);
     time=new Uint8Array(analyser.fftSize);freq=new Uint8Array(analyser.frequencyBinCount);
   }
   await context.resume();
 }
 file.addEventListener("change",()=>{
   const selected=file.files?.[0];if(!selected)return;
   halt();if(objectURL)URL.revokeObjectURL(objectURL);
   objectURL=URL.createObjectURL(selected);player.src=objectURL;player.hidden=false;play.disabled=false;
   status.textContent="Áudio pronto. Use Reproduzir e animar.";
 });
 play.addEventListener("click",async()=>{
   try{if(mode==="demo")restore();await prepare();await player.play();begin("audio");status.textContent="Fala acompanhando o áudio.";}catch(e){restore();status.textContent="Não foi possível reproduzir: "+e.message;}
 });
 player.addEventListener("play",async()=>{
   try{await prepare();begin("audio");}catch(e){player.pause();status.textContent=e.message;}
 });
 player.addEventListener("pause",()=>{if(mode==="audio")restore();stop.disabled=true;});
 player.addEventListener("ended",()=>{restore();stop.disabled=true;status.textContent="Áudio concluído.";});
 player.addEventListener("error",()=>{halt();status.textContent="Formato de áudio indisponível ou arquivo inválido.";});
 stop.addEventListener("click",()=>{halt();player.currentTime=0;status.textContent="Fala interrompida.";});
 demo.addEventListener("click",()=>{
   if(mode==="demo"){halt();return;}
   if(!player.paused)player.pause();demo.textContent="Parar simulação";begin("demo");status.textContent="Simulação de fala em andamento.";
 });
 const reset=$("reset");
 if(reset)reset.addEventListener("click",()=>halt());
 window.addEventListener("pagehide",()=>{halt();if(objectURL)URL.revokeObjectURL(objectURL);if(context)context.close();});
};
})(globalThis.SVGCharacter);
