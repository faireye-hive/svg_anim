(function (C) {
  "use strict";
  C.register("hair-back", 0, s => {
    if (s.hairStyle === "long") return `
      <path d="M77 140 C40 -35 365 -35 338 145 Q321 310 373 425 Q275 450 205 390 Q125 450 25 425 Q83 305 77 140Z"
        fill="${s.hairColor}" stroke="#181818" stroke-width="3"/>`;
    return C.hairBack[s.hairStyle]?.(s) || "";
  });
  C.register("hair-front", 100, s => {
    if (s.hairStyle !== "long") return C.hairFront[s.hairStyle]?.(s) || "";
    return `
      <g data-part="hair-volume">
        <path d="M207 12 C80 -12 44 105 76 240 Q80 280 61 333 Q119 294 111 168 Q154 129 207 58 Q226 135 303 173 Q318 270 293 337 Q356 300 344 150 C352 45 270 -4 207 12Z"
          fill="${s.hairColor}" stroke="#181818" stroke-width="3"/>
      </g>
      <g data-part="hair-highlights" fill="#ffffff" opacity="0.19">
        <path d="M194 30 Q90 53 90 195 Q109 111 194 30"/>
        <path d="M226 29 Q317 65 326 192 Q299 105 226 29"/>
      </g>
      <g data-part="hair-details" fill="none" stroke="#181818" stroke-width="1.7">
        <path d="M202 27 Q169 111 104 145"/>
        <path d="M218 36 Q257 132 315 158"/>
        <path d="M91 179 Q105 263 77 306"/>
        <path d="M325 182 Q339 266 309 305"/>
      </g>`;
  });
  C.hairBack = {};
  C.hairFront = {};
})(globalThis.SVGCharacter);
