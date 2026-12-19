// Two salon cuts drawn as matching Bézier paths, not a squeezed front SVG.
// A path pair covers the same lock in front and right profile; the perspective
// renderer mirrors the whole pose for the left profile (fronts are bilateral).
(function(C){
"use strict";
const cuts = {himeLayers:[], tideLob:[]};
const number=/-?\d+(?:\.\d+)?/g;
// Compile corresponding points once. Only our fixed, absolute-coordinate art
// enters this helper; no user strings are interpreted as SVG commands.
function piece(cut,layer,material,front,side){
 const a=front.match(number).map(Number),b=side.match(number).map(Number);
 const chunks=front.split(number);
 if(chunks.join("|")!==side.split(number).join("|"))throw new Error("Incompatible hair keyframes: "+cut);
 cuts[cut].push({layer,material,at(t){
   if(t===0)return front;if(t===1)return side;
   return chunks.reduce((out,s,i)=>out+(i?Math.round((a[i-1]+(b[i-1]-a[i-1])*t)*10)/10:"")+s,"");
 }});
}
const h=(...v)=>piece("himeLayers",...v), w=(...v)=>piece("tideLob",...v);
// Hime: straight curtains behind blunt, cheek-length steps and a brow fringe.
h("back","shadow",
 "M204 9 C113 8 67 61 67 142 C67 240 66 365 45 416 Q79 428 143 420 Q174 421 204 415 Q234 421 265 420 Q329 428 363 416 C342 365 341 240 341 142 C341 61 295 8 204 9Z",
 "M185 9 C106 9 61 64 62 141 C61 238 57 356 33 410 Q58 424 100 420 Q131 422 154 409 Q170 415 180 404 Q211 409 229 393 C208 341 219 236 262 146 C294 72 261 8 185 9Z");
h("back","light",
 "M80 193 C90 289 79 375 63 408 Q79 391 86 350 Q94 281 80 193Z M328 193 C318 289 329 375 345 408 Q329 391 322 350 Q314 281 328 193Z",
 "M66 194 C70 288 57 374 43 403 Q60 389 67 344 Q79 275 66 194Z M180 187 C153 276 156 354 166 391 Q149 375 149 342 Q144 278 180 187Z");
h("front","cap",
 "M204 7 C119 6 69 51 65 139 C61 191 78 248 80 267 L122 259 Q114 210 121 153 Q150 156 170 154 L174 146 L175 154 Q189 156 204 155 Q219 156 233 154 L234 146 L238 154 Q258 156 287 153 Q294 210 286 259 L328 267 C330 248 347 191 343 139 C339 51 289 6 204 7Z",
 "M185 7 C105 7 54 62 55 142 C55 192 76 244 88 270 L144 262 Q138 208 160 146 Q193 146 217 147 L224 138 L223 147 Q237 150 252 150 Q264 150 276 148 L278 141 L280 148 Q293 149 307 143 Q305 153 301 166 L308 163 C315 142 315 114 305 90 C287 35 249 6 185 7Z");
h("front","shine",
 "M92 99 Q108 50 161 32 Q127 53 109 84 Q104 86 92 99Z M316 99 Q300 50 247 32 Q281 53 299 84 Q304 86 316 99Z",
 "M78 107 Q89 55 141 33 Q112 56 96 87 Q90 91 78 107Z M271 52 Q255 31 217 23 Q249 35 262 51 Q268 51 271 52Z");
h("front","silk",
 "M85 165 Q84 212 91 253 Q93 258 96 258 Q88 209 85 165Z M323 165 Q324 212 317 253 Q315 258 312 258 Q320 209 323 165Z",
 "M85 160 Q86 215 102 256 Q106 262 110 261 Q96 211 85 160Z M303 132 Q305 142 302 153 Q305 150 306 146 Q306 139 303 132Z");
h("front","seam",
 "M173 31 C145 53 122 96 121 151 M235 31 C263 53 286 96 287 151 M190 44 Q180 93 180 132 M218 44 Q228 93 228 132",
 "M180 26 C141 45 128 93 143 142 M215 31 C257 41 289 95 294 133 M201 39 Q202 93 217 133 M225 40 Q261 72 271 126");
// Shoulder waves: a fuller crown, temple part and pinched S-shaped ends.
w("back","shadow",
 "M204 12 C124 4 63 58 65 139 C72 188 40 221 56 257 C77 295 39 324 44 357 Q69 393 117 365 Q152 389 204 362 Q256 389 291 365 Q339 393 364 357 C369 324 331 295 352 257 C368 221 336 188 343 139 C345 58 284 4 204 12Z",
 "M182 12 C117 6 49 55 52 138 C58 183 30 221 44 254 C62 295 24 324 32 351 Q56 385 91 363 Q115 385 137 364 Q168 379 190 360 Q214 366 234 341 C242 307 217 277 229 251 C244 215 238 181 263 139 C290 69 248 7 182 12Z");
w("front","cap",
 "M204 13 C157 0 91 22 72 77 C52 125 72 162 63 195 C58 222 44 242 61 273 C78 301 71 328 57 344 Q96 339 109 311 C129 270 89 243 104 201 Q113 179 120 142 Q164 136 204 66 Q244 136 288 142 Q295 179 304 201 C319 243 279 270 299 311 Q312 339 351 344 C337 328 330 301 347 273 C364 242 350 222 345 195 C336 162 356 125 336 77 C317 22 251 0 204 13Z",
 "M191 12 C142 0 79 28 60 80 C42 128 65 157 57 198 C52 225 41 242 59 273 C77 295 70 326 54 342 Q93 338 108 309 C133 272 97 238 117 192 Q136 170 150 141 Q209 130 247 65 Q271 113 291 126 Q305 140 305 154 C307 166 300 173 297 183 Q304 179 308 169 C308 164 311 157 312 149 C315 138 314 125 312 110 C309 96 309 86 303 72 C283 22 231 1 191 12Z");
w("front","light",
 "M75 191 C74 223 54 243 68 267 C83 292 85 311 72 330 Q103 302 84 267 C70 244 84 221 75 191Z M333 191 C334 223 354 243 340 267 C325 292 323 311 336 330 Q305 302 324 267 C338 244 324 221 333 191Z",
 "M71 191 C68 225 55 245 66 267 C85 292 82 310 69 328 Q101 303 82 267 C67 244 80 220 71 191Z M309 135 C310 141 311 145 309 151 C307 157 307 162 305 167 Q311 159 311 152 C313 144 312 139 309 135Z");
w("front","shine",
 "M77 112 Q86 50 152 29 Q117 48 104 75 Q90 89 77 112Z M331 112 Q322 50 256 29 Q291 48 304 75 Q318 89 331 112Z",
 "M66 118 Q76 56 140 30 Q103 53 92 79 Q78 93 66 118Z M296 79 Q282 42 242 30 Q267 47 278 61 Q290 66 296 79Z");
w("front","seam",
 "M191 35 C165 78 113 103 107 164 M217 35 C243 78 295 103 301 164 M92 208 C76 239 90 254 97 274 M316 208 C332 239 318 254 311 274",
 "M217 33 C184 74 131 100 110 161 M246 41 C269 54 296 91 303 117 M85 208 C69 237 86 254 91 274 M309 143 C309 149 309 153 307 157");
// Narrow outer locks pivot at the root, leaving the crown stable during motion.
h("back","loose",
 "M75 230 C74 316 63 397 41 424 Q59 418 67 393 Q78 343 75 230Z",
 "M63 233 C59 317 46 392 27 416 Q45 410 52 384 Q64 336 63 233Z");
w("back","loose",
 "M64 214 C34 262 85 287 44 341 Q68 329 68 302 Q69 282 58 261 Q50 240 64 214Z",
 "M53 211 C25 254 66 282 32 338 Q55 325 54 299 Q56 279 47 257 Q39 236 53 211Z");
// The far lock has its own profile keyframe tucked behind the head. Matching
// the front pair prevents a loose tip from jumping sides across zero yaw.
h("back","loose",
 "M333 230 C334 316 345 397 367 424 Q349 418 341 393 Q330 343 333 230Z",
 "M221 231 C207 305 209 361 224 396 Q212 389 208 369 Q201 318 221 231Z");
w("back","loose",
 "M344 214 C374 262 323 287 364 341 Q340 329 340 302 Q339 282 350 261 Q358 240 344 214Z",
 "M224 208 C247 245 207 275 234 328 Q215 317 217 293 Q215 275 224 253 Q231 231 224 208Z");
h("front","thread",
 "M104 90 C99 107 96 123 95 138 M121 102 Q122 95 126 89 M304 90 C309 107 312 123 313 138 M287 102 Q286 95 282 89",
 "M90 96 C84 111 82 126 81 141 M113 98 Q115 90 120 84 M277 59 C283 66 286 76 288 85 M282 81 Q280 73 278 69");
w("front","thread",
 "M77 140 Q72 159 74 173 M96 283 Q101 301 90 317 M331 140 Q336 159 334 173 M312 283 Q307 301 318 317",
 "M67 144 Q63 164 64 178 M86 283 Q92 301 81 317 M309 135 Q310 145 308 150 M305 166 Q305 168 303 171");
C.atelierHair=(s,t,id)=>{
 if(!Object.hasOwn(cuts,s.hairStyle))return null;
 const layer=id==="hair-front"?"front":id==="hair-back"?"back":null;
 if(!layer)return "";
 const c=s.hairColor,ink=C.shade(c,-.65);
 const paints={cap:c,shadow:C.shade(c,-.27),light:C.shade(c,.12),shine:C.shade(c,.32),silk:C.shade(c,.24),seam:"none",thread:"none",loose:C.shade(c,-.18)};
 return cuts[s.hairStyle].filter(p=>p.layer===layer).map(p=>{
   const loose=p.material==="loose",fine=p.material==="thread";
   const outline=p.material==="cap"||p.material==="shadow",line=p.material==="seam"||fine||loose;
   const mark='<path d="'+p.at(t)+'" fill="'+paints[p.material]+'" stroke="'+(outline||line?ink:"none")+'" stroke-width="'+(outline ? 2.6 : fine ? .65 : 1.15)+'" stroke-linejoin="round" stroke-linecap="round"/>';
   if(!loose||!s.hairMotion)return mark;
   const [x,y]=p.at(t).match(number);
   const pivot=x+" "+y;
   return '<g><animateTransform attributeName="transform" type="rotate" values="0 '+pivot+';1.3 '+pivot+';0 '+pivot+';-1.3 '+pivot+';0 '+pivot+'" dur="4.8s" repeatCount="indefinite"/>'+mark+'</g>';
 }).join("");
};
const previous=C.variant;
C.variant=(id,s,renderer)=>id.startsWith("hair-")?(C.atelierHair(s,0,id)??previous(id,s,renderer)):previous(id,s,renderer);
})(globalThis.SVGCharacter);
