(function (C) {
  "use strict";
  C.hairBack.short = s => `
    <path d="M77 145 C65 56 130 12 205 12 C291 10 348 67 340 157
      Q350 240 329 295 L339 313 Q313 308 293 290
      Q250 319 202 310 Q145 321 108 294 Q91 311 67 319
      Q86 278 74 222 Z" fill="${s.hairColor}" stroke="#181818" stroke-width="3" stroke-linejoin="round"/>
    <g fill="none" stroke="#181818" stroke-width="1.7" stroke-linecap="round">
      <path d="M84 223 Q96 277 79 305 M324 221 Q313 270 329 301"/>
    </g>`;
  C.hairFront.short = s => `
    <path d="M205 12 C119 -1 63 53 71 142 Q73 195 91 227
      Q97 190 111 166 Q142 133 171 56 Q202 113 249 128 Q279 139 302 155
      Q322 176 313 220 Q347 193 342 145
      C350 60 285 2 205 12Z" fill="${s.hairColor}" stroke="#181818" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#fff" opacity=".19">
      <path d="M191 29 Q97 47 88 147 Q111 83 191 29Z"/>
      <path d="M222 28 Q307 47 328 146 Q298 75 222 28Z"/>
    </g>
    <g fill="none" stroke="#181818" stroke-width="1.7" stroke-linecap="round">
      <path d="M184 25 Q145 74 103 145 M167 55 Q145 110 121 134"/>
      <path d="M190 34 Q227 105 309 145 M185 48 Q222 108 274 133 M83 154 Q84 184 91 203 M327 161 Q335 181 320 204"/>
    </g>`;
})(globalThis.SVGCharacter);
