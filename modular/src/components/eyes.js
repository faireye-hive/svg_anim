(function (C) {
  "use strict";

const openEyes = `<g transform="translate(145, 204)"> <path d="M -22 -22 Q 2 -28 24 -21" fill="none" stroke="#181818" stroke-width="1.8" stroke-linecap="round"/> <ellipse cx="0" cy="2" rx="19" ry="20" fill="url(#irisGrad)" stroke="#181818" stroke-width="2"/> <ellipse cx="0" cy="0" rx="4.5" ry="7" fill="#181818"/> <circle cx="-6" cy="-4" r="5" fill="#ffffff"/> <circle cx="9" cy="-4" r="2.8" fill="#ffffff"/> <circle cx="0" cy="12" r="2" fill="#ffffff" opacity="0.8"/> <path d="M -46 3 C -32 -16, 8 -22, 28 -4 C 12 -14, -18 -14, -34 2 L -29 12 C -36 7, -41 4, -46 3 Z" fill="#181818" stroke="#181818" stroke-width="1.2" stroke-linejoin="round"/> <path d="M -32 -4 Q -4 -20 26 -7" fill="none" stroke="#181818" stroke-width="2.2" stroke-linecap="round"/> <path d="M -20 21 Q 2 27 21 19" fill="none" stroke="#181818" stroke-width="2" stroke-linecap="round"/> <path d="M -14 23 L -18 28 M -8 24 L -11 29" stroke="#181818" stroke-width="1.5" stroke-linecap="round"/> </g> 
<g transform="translate(261, 204)"> <path d="M -24 -21 Q -2 -28 22 -22" fill="none" stroke="#181818" stroke-width="1.8" stroke-linecap="round"/> <ellipse cx="0" cy="2" rx="19" ry="20" fill="url(#irisGrad)" stroke="#181818" stroke-width="2"/> <ellipse cx="0" cy="0" rx="4.5" ry="7" fill="#181818"/> <circle cx="-6" cy="-4" r="5" fill="#ffffff"/> <circle cx="9" cy="-4" r="2.8" fill="#ffffff"/> <circle cx="0" cy="12" r="2" fill="#ffffff" opacity="0.8"/> <path d="M 46 3 C 32 -16, -8 -22, -28 -4 C -12 -14, 18 -14, 34 2 L 29 12 C 36 7, 41 4, 46 3 Z" fill="#181818" stroke="#181818" stroke-width="1.2" stroke-linejoin="round"/> <path d="M 32 -4 Q 4 -20 -26 -7" fill="none" stroke="#181818" stroke-width="2.2" stroke-linecap="round"/> <path d="M -21 19 Q -2 27 20 21" fill="none" stroke="#181818" stroke-width="2" stroke-linecap="round"/> <path d="M 8 24 L 11 29 M 14 23 L 18 28" stroke="#181818" stroke-width="1.5" stroke-linecap="round"/> </g> `;
C.register("eyes", 60, s => s.eyesClosed ? `
  <g fill="none" stroke="#181818" stroke-linecap="round" stroke-linejoin="round">
    <g transform="translate(145 204)">
      <path d="M-22 -22 Q2 -28 24 -21" stroke-width="1.8"/>
      <path d="M-43 2 Q-8 24 25 4 Q0 28 -33 12 Z" fill="#181818" stroke-width="1.4"/>
      <path d="M-31 13 l-6 4 M-24 17 l-5 5" stroke-width="1.6"/>
    </g>
    <g transform="translate(261 204)">
      <path d="M-24 -21 Q-2 -28 22 -22" stroke-width="1.8"/>
      <path d="M43 2 Q8 24 -25 4 Q0 28 33 12 Z" fill="#181818" stroke-width="1.4"/>
      <path d="M31 13 l6 4 M24 17 l5 5" stroke-width="1.6"/>
    </g>
  </g>` : openEyes);

})(globalThis.SVGCharacter);
