(function(C){
"use strict";
// Curvas editáveis da pose aprovada de 30° para a esquerda.
C.fichaLeft30["nose"] = `<defs>
  <linearGradient id="p30-v30-nose-tone" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b3b3b3"/>
    <stop offset=".52" stop-color="#747474"/>
    <stop offset="1" stop-color="#a4a4a4"/>
  </linearGradient>
</defs>
<g id="p30-v30-nose" fill="url(#p30-v30-nose-tone)">
  <path d="M135 373 C132 381 127 387 122 390 Q121 392 122 395 L120.5 395 C119.4 393 119 390.5 120.2 389.3 C126.5 386 130.2 379.7 135 373Z"/>
  <path d="M120.8 396.2 C122.2 396 122.8 397.2 123.2 398.8 C123.5 399.7 122.4 400.5 121.7 399.7Z"/>
  <path d="M122.5 401.4 Q124.3 400.4 125.6 403.4 C127.1 407 129 409.7 130 411 C126.7 409.2 124.5 405 122.5 401.4Z"/>
</g>`;
})(globalThis.SVGCharacter);
