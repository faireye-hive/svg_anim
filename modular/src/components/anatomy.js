(function(C){
"use strict";
const ink="#181818";
function line(d,width=1.7,fill="none",opacity=1){
 return `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
}
function fill(d,color,opacity=1){
 return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
}
// The temples stay compatible with the original hair library. The cheekbones,
// mandibular angles, chin, neck and facial landmark placement vary independently.
C.faceTurnStyles={
 pear:{chin:358,jaw:12,skullWidth:.985},
 tapered:{chin:365,jaw:-11,skullWidth:1.035},
 compact:{chin:334,jaw:8,skullWidth:1.045}
};
const faces={
 // A narrow temple paired with a full lower jaw, not a scaled oval.
 pear:{d:"M88 185 C82 94 127 25 204 25 C281 25 326 94 320 185 C319 223 332 251 319 280 C303 318 259 346 224 356 Q204 361 184 356 C149 346 105 318 89 280 C76 251 89 223 88 185Z",jaw:"M91 252 C90 276 108 303 134 322 M317 252 C318 276 300 303 274 322",chin:"M183 351 Q204 358 225 351",neck:[146,262,354,405],eyes:[0,-2,.97],nose:2,mouth:6},
 // Strong upper cheeks, straight mandibular planes and a short pointed chin.
 tapered:{d:"M84 184 C69 101 121 20 204 20 C287 20 339 101 324 184 C321 218 311 246 294 266 L222 347 Q211 360 204 365 Q197 360 186 347 L114 266 C97 246 87 218 84 184Z",jaw:"M108 247 L124 270 156 305 M300 247 L284 270 252 305",chin:"M193 350 Q199 358 204 361 Q209 358 215 350",neck:[156,252,349,395],eyes:[0,-1,1.035],nose:-1,mouth:3},
 // Broad cheeks, a short lower third and a flattened chin arc.
 compact:{d:"M82 186 C68 100 121 24 204 24 C287 24 340 100 326 186 C333 226 325 261 307 284 Q275 320 237 330 Q204 337 171 330 Q133 320 101 284 C83 261 75 226 82 186Z",jaw:"M94 248 Q105 282 140 304 M314 248 Q303 282 268 304",chin:"M179 328 Q204 334 229 328",neck:[151,257,328,390],eyes:[0,2,1.025],nose:-6,mouth:-12},
 oval:{d:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 C314 223 309 254 291 280 C272 310 244 337 221 350 Q204 360 187 350 C163 337 135 310 116 280 Q91 244 86 185Z",jaw:"M112 252 Q118 281 143 309 M296 252 Q290 281 265 309",chin:"M186 347 Q204 359 222 347",neck:[153,255,350,396],eyes:[0,2,.98],nose:0,mouth:4},
 angular:{d:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 Q316 227 314 255 Q312 281 296 302 Q270 329 231 354 Q205 361 177 354 Q138 329 112 302 Q96 281 94 255Z",jaw:"M102 240 Q103 278 119 298 L155 328 M306 240 Q305 278 289 298 L253 328",chin:"M179 350 Q204 355 229 350",neck:[142,266,351,403],eyes:[0,-3,1.02],nose:3,mouth:7},
 round:{d:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 Q333 237 309 276 Q285 317 242 334 Q204 352 166 334 Q123 317 99 276 Q75 237 86 185Z",jaw:"M101 241 Q112 285 146 308 M307 241 Q296 285 262 308",chin:"M184 338 Q204 344 224 338",neck:[159,249,335,392],eyes:[0,3,1.015],nose:-3,mouth:-4},
 heart:{d:"M86 185 C70 97 121 22 204 22 C287 22 338 97 320 188 Q327 223 310 250 Q292 277 263 300 Q236 323 217 347 Q204 358 191 347 Q172 323 145 300 Q116 277 98 250 Q81 223 86 185Z",jaw:"M104 230 Q119 260 145 281 M304 230 Q289 260 263 281",chin:"M193 345 Q204 355 215 345",neck:[156,252,345,394],eyes:[0,-1,1.03],nose:-1,mouth:1},
 square:{d:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 Q320 227 318 268 Q317 297 292 315 L246 349 Q237 357 225 358 L183 358 Q171 357 162 349 L116 315 Q91 297 90 268Z",jaw:"M98 235 L99 267 Q101 293 126 309 L164 337 M310 235 L309 267 Q307 293 282 309 L244 337",chin:"M182 353 L226 353",neck:[139,269,350,407],eyes:[0,-4,1.035],nose:4,mouth:7},
 diamond:{d:"M86 185 C76 104 129 22 204 22 C279 22 332 104 320 188 Q341 222 318 254 Q290 291 257 316 Q223 349 204 365 Q185 349 151 316 Q118 291 90 254 Q67 222 86 185Z",jaw:"M96 242 Q122 282 151 300 M312 242 Q286 282 257 300",chin:"M192 353 L204 361 216 353",neck:[155,253,350,398],eyes:[0,-2,1.025],nose:2,mouth:5},
 long:{d:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 Q317 251 296 296 Q282 328 243 360 Q204 386 165 360 Q126 328 112 296 Q91 251 86 185Z",jaw:"M102 244 Q111 295 140 326 M306 244 Q297 295 268 326",chin:"M182 369 Q204 378 226 369",neck:[149,259,372,415],eyes:[0,-1,.99],nose:8,mouth:17},
 soft:{d:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 Q322 229 306 265 Q288 303 256 322 Q225 348 204 348 Q183 348 152 322 Q120 303 102 265 Q84 229 86 185Z",jaw:"M106 245 Q122 285 153 306 M302 245 Q286 285 255 306",chin:"M185 340 Q204 350 223 340",neck:[151,257,340,395],eyes:[0,2,1],nose:-1,mouth:-1}
};
function face(s,f){
 return line(f.d,3.15,s.skinColor)
 +line(f.jaw,1.05,"none",.30)+line(f.chin,.9,"none",.28);
}
function neck(s,f){
 const [l,r,y,base]=f.neck, mid=204, lower=y+30;
 const outline=`M${l} ${y-45} C${l+8} ${y+5} ${l+6} ${base-8} ${l-4} ${base} Q${l-38} ${base+16} 65 432 Q30 441 0 460 V500 H400 V431 Q360 419 345 414 Q${r+18} ${base+8} ${r+4} ${base} C${r-6} ${base-8} ${r-8} ${y+5} ${r} ${y-45}Z`;
 return fill(outline,s.skinColor)+line(`M${l} ${y-45} C${l+8} ${y+5} ${l+6} ${base-8} ${l-4} ${base} Q${l-38} ${base+16} 65 432 Q30 441 0 460 M${r} ${y-45} C${r-8} ${y+5} ${r-6} ${base-8} ${r+4} ${base} Q${r+18} ${base+8} 345 414 Q374 419 400 431`,3)
 +fill(`M${l} ${y-12} Q204 ${y+22} ${r} ${y-12} L${r-3} ${y+10} Q204 ${y+21} ${l+4} ${y+7}Z`,C.shade(s.skinColor,-.22),.72)
 +`<path d="M${l} ${y-12} Q204 ${y+22} ${r} ${y-12} L${r-3} ${y+10} Q204 ${y+21} ${l+4} ${y+7}Z" fill="url(#hatch)" opacity=".28"/>`
 +line(`M${l+12} ${y+18} Q${l+20} ${base} ${l+37} ${base+16} M${r-12} ${y+18} Q${r-20} ${base} ${r-37} ${base+16}`,1.2,"none",.38);
}
const noses={
 small:{shadow:"M201 238 Q194 250 198 258 Q202 263 208 260 Q205 253 201 238Z",ridge:"M203 239 Q197 250 199 256",wing:"M197 260 Q200 257 203 260 M207 260 Q211 257 212 261",tip:"M201 265 Q205 267 208 264"},
 straight:{shadow:"M208 219 Q206 240 196 256 Q193 263 201 267 Q211 269 215 263 Q205 260 205 247Z",ridge:"M208 222 Q206 240 198 254 Q194 261 199 264",wing:"M194 262 Q196 258 201 262 M209 261 Q214 259 216 263",tip:"M201 268 Q205 271 210 267"},
 strong:{shadow:"M210 218 Q216 234 204 248 Q195 257 193 264 Q197 272 210 271 Q220 267 220 261 Q209 260 210 251Z",ridge:"M210 219 Q215 232 208 242 L197 259 Q192 265 200 268",wing:"M193 263 Q192 257 199 260 M211 263 Q218 257 220 263 Q219 268 215 269",tip:"M199 270 Q205 274 211 270"},
 button:{shadow:"M202 242 Q196 249 196 257 Q194 263 201 267 Q208 268 214 262 Q211 255 207 253Z",ridge:"M204 243 Q198 249 198 255",wing:"M195 260 Q194 255 200 257 M208 257 Q215 255 214 261",tip:"M200 265 Q205 269 210 264"},
 broad:{shadow:"M206 224 Q207 242 197 252 Q185 257 191 266 Q204 277 218 267 Q224 259 214 253 Q208 241 206 224Z",ridge:"M206 226 Q204 244 198 251",wing:"M195 254 Q185 255 190 264 Q193 269 198 267 M213 254 Q223 255 219 264 Q216 269 211 267",tip:"M198 269 Q204 273 211 269"},
 aquiline:{shadow:"M208 218 Q216 235 209 248 L197 261 Q195 268 206 270 Q215 267 214 262 Q207 261 209 249Z",ridge:"M207 220 Q215 229 213 239 Q211 249 200 258 Q194 264 199 268",wing:"M196 263 Q199 259 203 263 M209 263 Q215 258 215 264",tip:"M200 269 Q205 272 210 269"},
 delicate:{shadow:"M203 234 Q201 247 197 255 Q200 263 206 261 L210 258 Q203 254 203 234Z",ridge:"M204 235 Q201 249 198 254",wing:"M199 261 Q201 258 204 260 M207 260 Q210 258 211 260",tip:"M202 264 Q205 266 208 264"}
};
function nose(s,n){
 const shade=C.shade(s.skinColor,-.24);
 return fill(n.shadow,shade,.48)+line(n.ridge,1.65,"none",.92)+line(n.wing,1.15,"none",.86)+line(n.tip,.95,"none",.49);
}
const ears={
 small:{outer:"M99 192 C82 179 71 190 74 208 Q76 238 97 251 Q108 258 112 249Z",helix:"M91 197 C80 189 80 201 84 218 Q87 231 98 235",fold:"M99 209 Q89 204 89 217 Q88 226 96 228 M99 237 Q94 243 101 246",shadow:"M91 205 Q80 213 89 229 L99 237 Q95 224 99 209Z"},
 pointed:{outer:"M100 190 Q72 180 44 157 Q50 194 69 222 Q85 253 111 261Z",helix:"M93 198 Q74 190 56 175 Q66 208 85 228",fold:"M92 207 Q82 202 84 218 Q87 229 99 231 M96 236 Q93 246 104 251",shadow:"M61 181 Q73 211 87 228 Q83 213 93 207 Q77 202 61 181Z"},
 rounded:{outer:"M99 192 C77 175 63 189 66 218 Q68 248 91 261 Q106 270 113 256Z",helix:"M90 195 C77 184 72 198 75 216 Q76 235 91 246",fold:"M96 206 Q84 200 84 215 Q84 226 94 230 M96 237 Q89 245 100 252",shadow:"M83 204 Q75 213 81 227 Q85 238 94 240 L96 230 Q84 227 87 212Z"},
 attached:{outer:"M100 192 Q78 180 71 201 Q67 229 85 247 Q94 256 112 255Z",helix:"M92 196 Q80 188 79 207 Q77 226 89 239",fold:"M96 207 Q86 202 86 216 Q88 224 97 226 M96 234 Q91 240 100 246",shadow:"M85 204 Q78 215 86 230 Q93 238 98 235 Q91 225 96 212Z"},
 prominent:{outer:"M99 188 C69 168 56 185 60 216 C64 247 83 270 110 267Z",helix:"M89 192 C72 179 67 194 69 213 Q72 239 92 252",fold:"M95 204 Q82 195 80 212 Q78 224 94 232 M96 240 Q87 248 101 258",shadow:"M78 200 Q68 213 76 231 Q82 243 94 242 L96 232 Q82 225 86 210Z"},
 elongated:{outer:"M99 185 Q75 172 67 198 Q61 228 83 258 Q97 277 112 268Z",helix:"M90 190 Q75 182 75 205 Q76 234 92 255",fold:"M95 205 Q83 199 84 216 Q86 230 97 232 M97 242 Q90 255 102 262",shadow:"M82 200 Q74 220 87 242 L99 247 Q93 232 97 218Z"}
};
function ear(s,e){
 const shadow=C.shade(s.skinColor,-.24);
 return [0,1].map(i=>`<g transform="${i?"translate(408 0) scale(-1 1)":""}">${line(e.outer,2.75,s.skinColor)}${fill(e.shadow,shadow,.55)}${line(e.helix,1.65)}${line(e.fold,1.45)}${line("M87 224 Q90 234 94 237",.8,"none",.36)}</g>`).join("");
}
const browGeometry={
 thin:[1.7,-1,0],thick:[7,0,0],straight:[4,3,0],arched:[4,-7,0],angled:[5,-3,6],soft:[3.2,-3,0],bushy:[8,-1,3],short:[4,-2,0]
};
const emotions={
 sad:[4,-10,-10],happy:[-2,-9,-3],angry:[-8,2,12],neutral:[0,-4,0],surprised:[-9,-13,-9],shy:[4,-7,-7],fear:[2,-13,-10],crying:[6,-11,-12]
};
function eyebrow(s){
 const [th,arch,tilt]=browGeometry[s.browStyle], [a,b,c]=emotions[s.expression];
 const x=s.browStyle==="short"?117:104,end=s.browStyle==="short"?180:186;
 const outer=163+a, middle=153+b+arch, inner=156+c+tilt;
 const d=`M${x} ${outer} C${x+22} ${middle-th*.55} ${end-25} ${middle-th*.6} ${end} ${inner} C${end-25} ${middle+th} ${x+24} ${middle+th*.6} ${x} ${outer}Z`;
 const hair=C.shade(s.hairColor,-.52);
 let ticks="";
 const count=th>=5?8:1;
 for(let j=1;j<count;j++){
   const t=j/count,xx=x+(end-x)*t;
   // Quadratic approximation of the silhouette's center line for short brow hairs.
   const yy=(1-t)**3*outer+3*(1-t)**2*t*middle+3*(1-t)*t*t*middle+t**3*inner;
   ticks+=`<path d="M${xx} ${yy} l3 -.9" stroke="${C.shade(hair,.26)}" stroke-width=".65" stroke-linecap="round"/>`;
 }
 return [0,1].map(i=>`<g transform="${i?"translate(408 0) scale(-1 1)":""}">${line(d,.85,hair)}${ticks}</g>`).join("");
}
const previous=C.variant;
function featureTransform(id,s,markup){
 const f=faces[s.faceStyle];if(!f)return markup;
 if(["eyes","eyebrows","expression-effects"].includes(id)){
   const [dx,dy,scale]=f.eyes;
   return `<g transform="translate(${204+dx} ${dy}) scale(${scale} 1) translate(-204 0)">${markup}</g>`;
 }
 if(["nose","nose-detail"].includes(id))return `<g transform="translate(0 ${f.nose})">${markup}</g>`;
 if(["mouth","mouth-detail"].includes(id))return `<g transform="translate(0 ${f.mouth})">${markup}</g>`;
 return markup;
}
C.variant=(id,s,original)=>{
 const f=faces[s.faceStyle],n=noses[s.noseStyle],e=ears[s.earStyle];
 if(f&&id==="face")return face(s,f);
 if(f&&id==="face-detail")return "";
 if(f&&id==="neck")return neck(s,f);
 if(f&&id==="neck-detail")return "";
 if(e&&id==="ears")return ear(s,e);
 if(e&&id==="ear-detail")return "";
 if(n&&id==="nose")return featureTransform(id,s,nose(s,n));
 if(n&&id==="nose-detail")return "";
 if(browGeometry[s.browStyle]&&id==="eyebrows")return featureTransform(id,s,eyebrow(s));
 if(browGeometry[s.browStyle]&&id==="brow-detail")return "";
 return featureTransform(id,s,previous(id,s,original));
};
})(globalThis.SVGCharacter);
