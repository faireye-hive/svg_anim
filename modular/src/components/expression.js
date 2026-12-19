(function (C) {
  "use strict";

const sadBrows = `<path d="M 102 178 C 122 158, 158 152, 185 142 C 175 152, 145 158, 102 178 Z" fill="#333333" stroke="#181818" stroke-width="1.6" stroke-linejoin="round"/> 
<path d="M 188 138 L 185 146" stroke="#181818" stroke-width="1.4" stroke-linecap="round"/> 
<path d="M 304 178 C 284 158, 248 152, 221 142 C 231 152, 261 158, 304 178 Z" fill="#333333" stroke="#181818" stroke-width="1.6" stroke-linejoin="round"/> 
<path d="M 218 138 L 221 146" stroke="#181818" stroke-width="1.4" stroke-linecap="round"/> `;
const sadMouth = `<g transform="translate(204, 304)"> <path d="M -16 2 C -12 -6, 12 -6, 16 2 C 12 8, -12 8, -16 2 Z" fill="#d9d9d9" stroke="#181818" stroke-width="2.2" stroke-linejoin="round"/> <path d="M -12 0 C -6 -3, 6 -3, 12 0 C 6 1.5, -6 1.5, -12 0 Z" fill="#ffffff" stroke="#181818" stroke-width="1.3"/> <path d="M -9 4 Q 0 1 9 4 Q 0 7 -9 4 Z" fill="#8c8c8c"/> </g> `;
const brows = {
  happy: `<path d="M102 173 Q141 140 184 150 Q145 152 102 173 Z M304 173 Q265 140 222 150 Q261 152 304 173 Z" fill="#333333" stroke="#181818" stroke-width="1.6" stroke-linejoin="round"/>`,
  angry: `<path d="M102 158 Q143 156 187 177 Q151 166 102 164 Z M304 158 Q263 156 219 177 Q255 166 304 164 Z" fill="#333333" stroke="#181818" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M189 165 l-3 9 M217 165 l3 9" fill="none" stroke="#181818" stroke-width="1.4" stroke-linecap="round"/>`
};
const mouths = {
  happy: `<g transform="translate(204 304)" stroke="#181818" stroke-linejoin="round">
    <path d="M-19 -3 Q0 4 19 -3 Q13 13 0 14 Q-13 13 -19 -3 Z" fill="#626262" stroke-width="2.2"/>
    <path d="M-15 0 Q0 6 15 0 Q11 7 0 8 Q-10 7 -15 0 Z" fill="#ffffff" stroke-width="1.2"/>
    <path d="M-7 11 Q0 8 7 11 Q0 14 -7 11 Z" fill="#a2a2a2" stroke="none"/>
  </g>`,
  angry: `<g transform="translate(204 304)" stroke="#181818" stroke-linejoin="round">
    <path d="M-17 4 Q-4 -9 13 -3 L18 4 Q0 1 -17 4 Z" fill="#777777" stroke-width="2.2"/>
    <path d="M-12 1 Q0 -6 12 -1 L14 1 Q0 0 -12 1 Z" fill="#ffffff" stroke-width="1.1"/>
    <path d="M-7 9 Q1 7 8 9" fill="none" stroke-width="1.3" stroke-linecap="round"/>
  </g>`
};
C.register("eyebrows", 70, s => s.expression === "sad" ? sadBrows : (brows[s.expression] || sadBrows));
C.register("mouth", 90, s => s.expression === "sad" ? sadMouth : (mouths[s.expression] || sadMouth));

})(globalThis.SVGCharacter);
