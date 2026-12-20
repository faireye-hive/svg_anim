(function(C){
"use strict";
C.fichaParts.eyebrows=s=>{
 const e={happy:2,angry:6,surprised:-6,shy:1,fear:-5,crying:-3}[s.expression]||0;
 const ink=C.shade(s.hairColor,-.59);
 return C.fichaPath(
  `M104 ${177-e/2} C115 ${167-e/2} 155 ${161+e} 168 ${176+e} C147 ${169+e} 122 ${170-e/2} 104 ${177-e/2} Z M235 ${176+e} C246 ${162+e} 286 ${163-e/2} 302 ${176-e/2} C279 ${168-e/2} 255 ${168+e} 235 ${176+e} Z`,
  {fill:ink,stroke:"none"}
 );
};
})(globalThis.SVGCharacter);
