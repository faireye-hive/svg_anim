(function (C) {
  "use strict";

C.register("neck", 20, s => `
  <path d="M148 318 C154 345 155 375 145 395 C138 408 105 418 65 432 Q30 441 0 460 V500 H400 V431 Q374 420 345 414 C305 410 272 406 265 395 C255 375 254 345 258 314 Z" fill="${s.skinColor}"/>
  <path d="M0 460 Q30 441 65 432 M345 414 Q374 420 400 431" fill="none" stroke="#181818" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M 148 318 C 154 345, 155 375, 145 395 C 138 408, 105 418, 65 432" fill="none" stroke="#181818" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/> 
<path d="M 258 314 C 254 345, 255 375, 265 395 C 272 406, 305 410, 345 414" fill="none" stroke="#181818" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/> 
<path d="M 149 320 L 204 352 L 257 316 L 255 335 L 195 395 L 153 355 Z" fill="url(#hatch)" opacity="0.65"/> 
<line x1="185" y1="382" x2="235" y2="336" stroke="#333333" stroke-width="1.2" stroke-linecap="round"/> 
<line x1="196" y1="398" x2="252" y2="346" stroke="#333333" stroke-width="1.1" stroke-linecap="round"/> 
`);
C.register("ears", 30, s => `
  <path d="M94 188 C74 176 68 212 82 242 C90 258 102 266 112 266 Z M312 192 C332 180 336 214 322 244 C314 258 302 264 292 264 Z" fill="${s.skinColor}"/>
  <g stroke="#181818" fill="none" stroke-linecap="round" stroke-linejoin="round"> <path d="M 94 188 C 74 176, 68 212, 82 242 C 90 258, 102 266, 112 266" stroke-width="2.8"/> <path d="M 88 196 C 78 194, 78 218, 86 236" stroke-width="1.8"/> <path d="M 94 212 C 88 216, 88 226, 96 228" stroke-width="1.6"/> <path d="M 96 238 C 94 246, 98 252, 106 254" stroke-width="1.6"/> </g> 
<g stroke="#181818" fill="none" stroke-linecap="round" stroke-linejoin="round"> <path d="M 312 192 C 332 180, 336 214, 322 244 C 314 258, 302 264, 292 264" stroke-width="2.8"/> <path d="M 318 200 C 326 198, 326 220, 318 238" stroke-width="1.8"/> <path d="M 312 216 C 318 220, 318 228, 310 230" stroke-width="1.6"/> <path d="M 310 240 C 312 248, 308 252, 300 254" stroke-width="1.6"/> </g> 
`);
C.register("face", 40, s => `<path d="M 86 185 C 72 95, 125 22, 204 22 C 283 22, 336 95, 320 188 C 312 230, 302 265, 290 286 C 272 310, 235 335, 204 352 C 173 335, 136 310, 118 286 C 106 265, 94 230, 86 185 Z" fill="${s.skinColor}" stroke="#181818" stroke-width="3.6" stroke-linejoin="round"/> `);
C.register("nose", 80, () => `<g stroke="#181818" fill="none" stroke-linecap="round"> <path d="M 203 236 L 198 252" stroke-width="1.5"/> <path d="M 201 241 L 207 248" stroke-width="1.2"/> <path d="M 203 244 L 208 245" stroke-width="1"/> <circle cx="198" cy="266" r="1.6" fill="#181818"/> </g> `);

})(globalThis.SVGCharacter);
