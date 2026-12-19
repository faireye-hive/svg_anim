(function (C) {
  "use strict";
  C.hairBack.ponytail = s => `
    <g stroke="#181818" stroke-linejoin="round">
      <path d="M300 91 Q337 56 358 93 C381 130 354 182 370 235
        Q380 276 392 296 Q364 288 347 267 Q361 314 384 338
        Q339 330 319 282 Q299 238 304 179Z"
        fill="${s.hairColor}" stroke-width="3"/>
      <path d="M335 98 Q369 111 351 180 Q344 227 369 273
        M324 133 Q318 219 351 291" fill="none" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M344 102 Q367 124 352 160 Q359 124 344 102Z" fill="#fff" opacity=".19" stroke="none"/>
      <path d="M309 108 Q325 90 337 96 L340 114 Q325 113 316 126Z" fill="#272a43" stroke-width="2"/>
    </g>
    <path d="M77 140 C40 -35 365 -35 338 145 Q326 213 304 252
      Q202 280 101 251 Q79 213 77 140Z" fill="${s.hairColor}" stroke="#181818" stroke-width="3"/>`;
  C.hairFront.ponytail = s => `
    <path d="M205 12 C109 -2 62 58 74 147 Q78 184 92 209
      Q90 177 109 156 Q193 132 291 89 Q313 91 326 111
      Q342 131 340 145
      C350 52 276 0 205 12Z" fill="${s.hairColor}" stroke="#181818" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#fff" opacity=".19">
      <path d="M193 29 Q97 48 87 148 Q111 84 193 29Z"/>
      <path d="M223 28 Q310 48 329 143 Q294 70 223 28Z"/>
    </g>
    <g fill="none" stroke="#181818" stroke-width="1.7" stroke-linecap="round">
      <path d="M190 24 Q138 42 96 119 M221 29 Q171 89 106 146 M257 39 Q215 91 152 123 M282 51 Q250 85 204 107"/>
      <path d="M91 159 Q88 178 94 193 M326 157 Q330 181 316 196"/>
    </g>`;
})(globalThis.SVGCharacter);
