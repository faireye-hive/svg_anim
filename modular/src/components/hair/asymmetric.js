(function(C){
"use strict";
// Original SVG paths provided by the user, retained in the 400 × 500 coordinate system.
const back="<g>\n\n\n    \n    <g fill=\"#f7f6f2\" stroke=\"#181818\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      \n      <path d=\"M 142 278 C 122 315, 148 358, 136 392 C 128 412, 108 424, 92 424 C 118 430, 148 418, 162 390 C 174 365, 162 325, 152 295 Z\" stroke-width=\"2.4\" />\n      \n      <path d=\"M 144 310 C 156 340, 156 378, 136 404 C 148 382, 148 350, 138 324 Z\" fill=\"#d4d4d4\" stroke=\"none\" />\n\n      \n      <path d=\"M 96 250 C 66 298, 66 358, 104 388 C 126 404, 152 398, 162 380 C 138 388, 114 378, 106 352 C 98 326, 112 292, 128 268 Z\" stroke-width=\"2.3\" />\n      \n      <path d=\"M 82 325 C 86 362, 112 386, 144 386 C 118 396, 86 380, 76 348 Z\" fill=\"#d6d6d6\" stroke=\"none\" />\n\n      \n      <path d=\"M 105 172 C 74 178, 66 212, 76 245 C 82 222, 92 198, 112 186 Z\" stroke-width=\"2.0\" />\n      <path d=\"M 72 205 C 64 225, 66 248, 74 265\" fill=\"none\" stroke-width=\"1.4\" />\n\n      \n      <path d=\"M 78 355 C 76 382, 96 406, 124 410\" fill=\"none\" stroke-width=\"1.4\" />\n      <path d=\"M 155 362 C 165 385, 154 412, 132 422\" fill=\"none\" stroke-width=\"1.3\" />\n    </g>\n\n    \n    <g fill=\"#f7f6f2\" stroke=\"#181818\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      \n      <path d=\"M 288 242 C 306 286, 304 338, 276 356 C 260 366, 244 358, 242 342 C 240 326, 254 314, 268 318 C 254 308, 234 316, 230 338 C 226 364, 248 390, 282 388 C 318 386, 336 342, 322 288 Z\" stroke-width=\"2.4\" />\n      \n      <path d=\"M 294 268 C 306 305, 300 344, 274 360 C 292 348, 296 315, 286 285 Z\" fill=\"#d4d4d4\" stroke=\"none\" />\n\n      \n      <path d=\"M 318 168 C 354 185, 368 228, 352 268 C 344 286, 332 296, 322 302 C 338 282, 344 252, 334 222 C 328 202, 318 188, 310 178 Z\" stroke-width=\"2.1\" />\n      <path d=\"M 346 212 C 362 238, 362 268, 348 288\" fill=\"none\" stroke-width=\"1.3\" />\n    </g>\n  </g>\n\n  \n  \n  \n  \n  ";
const front="<g>\n    \n    <g fill=\"#f7f6f2\" stroke=\"#181818\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      \n      <path d=\"M 168 48 C 192 14, 248 12, 272 46 C 250 30, 204 28, 168 48 Z\" stroke-width=\"2.2\" />\n      \n      <path d=\"M 132 76 C 168 38, 246 32, 282 62 C 254 48, 192 50, 132 76 Z\" stroke-width=\"2.3\" />\n      \n      <path d=\"M 102 152 C 96 104, 128 66, 184 58 C 148 82, 122 116, 102 152 Z\" stroke-width=\"2.2\" />\n      <path d=\"M 124 128 C 138 96, 162 76, 188 64\" fill=\"none\" stroke-width=\"1.2\" opacity=\"0.7\" />\n    </g>\n\n    \n    <path d=\"M 114 284 C 165 288, 228 258, 266 205 L 258 192 C 222 244, 162 274, 114 284 Z\" fill=\"#c8c8c8\" opacity=\"0.55\" />\n\n    \n    <g fill=\"#f7f6f2\" stroke=\"#181818\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      \n      <path d=\"M 142 252 C 178 268, 224 252, 254 214 C 266 198, 274 176, 276 154 C 262 182, 242 214, 212 232 C 186 248, 162 252, 142 252 Z\" stroke-width=\"2.2\" />\n      \n      <path d=\"M 156 250 C 186 256, 218 242, 240 218 C 216 248, 182 260, 156 250 Z\" fill=\"#d6d6d6\" stroke=\"none\" />\n\n      \n      <path d=\"M 278 76 C 296 112, 294 172, 266 222 C 250 250, 228 270, 206 282 C 232 256, 252 218, 262 174 C 270 138, 272 104, 278 76 Z\" stroke-width=\"2.3\" />\n    </g>\n\n    \n    <g fill=\"#f7f6f2\" stroke=\"#181818\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      \n      <path d=\"M 218 64 C 154 78, 94 142, 66 226 C 52 268, 52 316, 68 352 C 64 316, 72 276, 92 236 C 118 184, 164 128, 218 64 Z\" stroke-width=\"2.4\" />\n\n      \n      <path d=\"M 278 68                C 266 46, 232 46, 198 68                C 146 102, 114 166, 98 232                C 92 258, 86 278, 78 294                C 108 290, 148 272, 186 238                C 234 196, 268 134, 278 68 Z\" stroke-width=\"2.6\" />\n\n      \n      <path d=\"M 274 68 C 260 52, 232 54, 204 72 C 232 62, 256 64, 272 78 Z\" fill=\"#d4d4d4\" stroke=\"none\" />\n      <path d=\"M 96 288 C 134 276, 178 246, 216 198 C 182 248, 138 282, 86 292 Z\" fill=\"#d8d8d8\" stroke=\"none\" />\n\n      \n      <path d=\"M 256 68 C 212 108, 176 168, 146 238\" fill=\"none\" stroke-width=\"1.2\" opacity=\"0.7\" />\n      <path d=\"M 244 64 C 194 102, 156 162, 126 244\" fill=\"none\" stroke-width=\"1.1\" opacity=\"0.6\" />\n      <path d=\"M 268 82 C 236 134, 204 188, 168 234\" fill=\"none\" stroke-width=\"1.1\" opacity=\"0.65\" />\n      <path d=\"M 164 156 C 144 194, 128 232, 114 268\" fill=\"none\" stroke-width=\"1.0\" opacity=\"0.55\" />\n\n      \n      <path d=\"M 262 152 C 242 214, 198 272, 132 288 C 118 292, 106 290, 98 286\" fill=\"none\" stroke-width=\"1.3\" />\n      <path d=\"M 252 178 C 228 232, 184 278, 124 292\" fill=\"none\" stroke-width=\"1.0\" opacity=\"0.75\" />\n    </g>\n\n    \n    <g fill=\"#f7f6f2\" stroke=\"#181818\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      \n      <path d=\"M 278 72                C 298 106, 304 162, 314 218                C 324 272, 344 316, 336 364                C 332 384, 318 400, 302 408                C 322 388, 326 356, 314 318                C 302 282, 286 244, 282 194                C 278 148, 282 104, 278 72 Z\" stroke-width=\"2.4\" />\n\n      \n      <path d=\"M 280 70                C 312 76, 332 122, 342 176                C 352 232, 372 282, 362 336                C 356 364, 342 382, 326 392                C 344 372, 350 340, 342 302                C 334 264, 314 228, 304 176                C 296 134, 292 92, 280 70 Z\" stroke-width=\"2.4\" />\n\n      \n      <path d=\"M 284 76 C 304 92, 316 134, 324 182 C 312 142, 300 104, 282 82 Z\" fill=\"#d4d4d4\" stroke=\"none\" />\n      <path d=\"M 336 274 C 354 306, 358 344, 342 374 C 352 346, 348 312, 332 284 Z\" fill=\"#d6d6d6\" stroke=\"none\" />\n\n      \n      <path d=\"M 290 80 C 314 112, 326 164, 338 224\" fill=\"none\" stroke-width=\"1.2\" opacity=\"0.75\" />\n      <path d=\"M 296 86 C 320 120, 332 172, 344 232\" fill=\"none\" stroke-width=\"1.0\" opacity=\"0.6\" />\n      <path d=\"M 326 248 C 344 286, 352 328, 340 366\" fill=\"none\" stroke-width=\"1.1\" opacity=\"0.7\" />\n      <path d=\"M 296 226 C 306 268, 322 308, 322 348\" fill=\"none\" stroke-width=\"1.0\" opacity=\"0.6\" />\n    </g>\n\n    \n    <g fill=\"none\" stroke=\"#181818\" stroke-linecap=\"round\">\n      <path d=\"M 182 32 C 212 10, 254 14, 272 44\" stroke-width=\"1.3\" />\n      <path d=\"M 288 68 C 312 72, 328 96, 336 124\" stroke-width=\"1.0\" opacity=\"0.65\" />\n      <path d=\"M 60 282 C 52 308, 54 334, 64 354\" stroke-width=\"1.3\" />\n    </g>\n  </g>\n";
// The supplied locks were separate shapes. This continuous crown and side
// silhouette fills the gaps and sits underneath the original foreground locks.
function crown(s){
 const c=s.hairColor,shade=C.shade(c,-.14),light=C.shade(c,.22);
 return `<g stroke-linecap="round" stroke-linejoin="round">
   <path d="M75 209
      C57 175 56 132 75 87
      C95 37 143 10 193 9
      C228 -1 274 12 303 31
      C341 56 354 102 349 150
      C349 175 339 204 330 224
      Q316 211 310 190
      C300 151 293 107 277 73
      C244 54 211 70 184 98
      C150 132 123 174 105 216
      Q94 232 85 242
      Q82 226 75 209Z" fill="${c}" stroke="#181818" stroke-width="2.6"/>
   <path d="M91 171 C71 221 62 280 69 330 Q76 310 86 279
      C100 246 117 214 133 186 Q112 174 91 171Z"
      fill="${c}" stroke="none"/>
   <path d="M302 150 C321 192 334 238 344 282 Q350 306 343 334
      Q329 311 323 287 C315 254 300 213 291 189Z"
      fill="${c}" stroke="none"/>
   <path d="M74 151 C76 86 120 40 175 25
      Q210 14 244 22 C176 27 124 66 101 119 Q83 148 82 188Z"
      fill="${light}" opacity=".28"/>
   <path d="M273 28 C318 48 344 96 342 155 Q333 135 321 114
      C311 79 295 52 273 28Z" fill="${shade}" opacity=".72"/>
   <g fill="none" stroke="#181818">
     <path d="M71 147 C79 83 122 42 182 24" stroke-width="1.25" opacity=".65"/>
     <path d="M82 159 C98 96 146 47 205 30" stroke-width=".9" opacity=".5"/>
     <path d="M239 20 C289 21 329 65 340 114" stroke-width="1.15" opacity=".58"/>
     <path d="M279 37 Q320 61 335 101" stroke-width=".9" opacity=".48"/>
   </g>
 </g>`;
}
function rearSilhouette(s){
 const c=C.shade(s.hairColor,-.1);
 return `<path d="M78 154 C53 109 71 57 114 33
      Q158 4 204 11 Q258 0 305 32 C351 61 359 123 335 177
      C329 209 338 244 344 272 Q320 296 301 274
      Q287 246 275 220 Q204 247 130 224
      Q116 252 102 273 Q78 279 65 263
      C75 227 83 188 78 154Z"
      fill="${c}" stroke="#181818" stroke-width="2.4" stroke-linejoin="round"/>`;
}
function recolor(markup,s){
  if(s.hairColor==="#f7f6f2"&&s.skinColor==="#f7f6f2")return markup;
  return markup.replace(/#f7f6f2/g,s.hairColor)
    .replace(/#d4d4d4/g,C.shade(s.hairColor,-.20))
    .replace(/#d6d6d6/g,C.shade(s.hairColor,-.17))
    .replace(/#d8d8d8/g,C.shade(s.hairColor,-.15))
    .replace(/#c8c8c8/g,C.shade(s.skinColor,-.20));
}
const previous=C.variant;
C.variant=(id,s,original)=>{
  if(s.hairStyle==="asymmetricWaves"){
    if(id==="hair-back")return rearSilhouette(s)+recolor(back,s);
    if(id==="hair-front")return crown(s)+recolor(front,s);
    if(id==="hair-front-detail"||id==="hair-back-detail")return "";
  }
  return previous(id,s,original);
};
})(globalThis.SVGCharacter);
