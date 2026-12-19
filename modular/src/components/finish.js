(function (C) {
  "use strict";
  // Detalhes ficam em camadas próprias para preservar os contornos originais.
  C.register("neck-detail", 21, () => `
    <g fill="none" stroke="#181818" stroke-linecap="round">
      <path d="M151 360 Q156 385 148 406 M258 359 Q253 385 262 405"
        stroke-width="1.1" opacity=".42"/>
      <path d="M44 459 Q93 438 133 441 Q158 443 178 454
        M357 438 Q307 431 274 442 Q254 448 232 456"
        stroke-width="1.5" opacity=".64"/>
      <path d="M65 462 Q104 447 135 448 M338 444 Q304 439 278 448
        M189 456 q5 4 10 5 M220 460 q5-2 8-5"
        stroke-width=".9" opacity=".34"/>
    </g>`);
  C.register("ear-detail", 31, () => `
    <g fill="none" stroke="#181818" stroke-linecap="round" stroke-linejoin="round">
      <path d="M83 204 Q81 215 86 224 M91 231 Q94 234 99 232
        M321 207 Q324 217 319 226 M315 233 Q312 236 307 233"
        stroke-width="1" opacity=".55"/>
      <path d="M88 239 l4 7 M91 239 l4 8 M316 241 l-4 7 M313 241 l-4 7"
        stroke-width=".85" opacity=".4"/>
    </g>`);
  C.register("face-detail", 45, () => `
    <g fill="#181818" opacity=".075">
      <path d="M99 230 Q107 268 131 289 Q112 278 103 257 Z"/>
      <path d="M311 230 Q300 271 277 294 Q297 282 306 260 Z"/>
      <path d="M152 314 Q176 337 204 348 Q231 337 255 315
        Q232 343 204 350 Q175 339 152 314 Z"/>
      <path d="M116 242 Q132 237 151 243 Q132 242 119 249 Z
        M255 244 Q273 238 291 242 L287 249 Q273 244 255 244 Z"/>
    </g>
    <g fill="none" stroke="#181818" stroke-linecap="round" opacity=".34">
      <path d="M111 251 Q117 268 127 278 M299 252 Q293 269 283 279"
        stroke-width="1.15"/>
      <path d="M121 246 l-4 7 M126 245 l-4 8 M131 245 l-4 7
        M280 246 l-4 7 M285 246 l-4 7 M290 247 l-4 7" stroke-width=".9"/>
      <path d="M172 332 Q187 342 198 346 M212 346 Q227 339 236 332"
        stroke-width=".85"/>
    </g>`);
  C.register("eye-white", 59, s => s.eyesClosed ? `` : `
    <g fill="#fff" stroke="none">
      <path d="M108 207 C120 190 153 182 172 200 Q169 215 165 223
        Q145 231 125 225 Q115 219 108 207Z"/>
      <path d="M298 207 C286 190 253 182 234 200 Q237 215 241 223
        Q261 231 281 225 Q291 219 298 207Z"/>
    </g>`);
  C.register("eye-detail", 61, s => s.eyesClosed ? `` : `
    ${[145, 261].map(x => `
      <g transform="translate(${x} 204)" fill="none" stroke-linecap="round">
        <g stroke="#181818" stroke-width="1" opacity=".48">
          <path d="M-15 5 Q-14 12 -9 16 M-12 7 L-8 13
            M15 5 Q14 12 9 16 M12 8 L8 14 M-4 17 l1 3 M4 17 l-1 3"/>
        </g>
        <g stroke="#ffffff" stroke-width="1.2" opacity=".55">
          <path d="M-12 11 l3 4 M-7 15 l2 3 M9 12 l-2 4"/>
        </g>
      </g>`).join("")}
    <g fill="none" stroke="#181818" stroke-linecap="round">
      <path d="M103 206 Q112 202 119 197 M303 206 Q294 202 287 197"
        stroke-width="1.15"/>
      <path d="M129 230 Q140 234 150 231 M277 230 Q266 234 256 231"
        stroke-width=".9" opacity=".5"/>
    </g>`);
  C.register("brow-detail", 71, s => s.expression === "sad" ? `
    <g fill="none" stroke="#181818" stroke-width=".9" stroke-linecap="round" opacity=".7">
      <path d="M115 171 l12 -8 M131 162 l13 -6 M148 155 l13 -5 M165 149 l12 -4
        M291 171 l-12 -8 M275 162 l-13 -6 M258 155 l-13 -5 M241 149 l-12 -4"/>
    </g>` : ``);
  C.register("nose-detail", 81, () => `
    <path d="M198 252 Q196 259 200 263 Q203 262 205 260
      Q200 260 198 252Z" fill="#181818" opacity=".12"/>
    <path d="M198 252 Q193 260 198 264 Q201 265 204 262"
      fill="none" stroke="#181818" stroke-width="1.15" stroke-linecap="round" opacity=".65"/>
    <g fill="none" stroke="#181818" stroke-linecap="round">
      <path d="M205 255 Q208 258 206 261" stroke-width="1" opacity=".42"/>
      <path d="M196 265 q2 -2 4 0" stroke-width="1.15" opacity=".7"/>
    </g>`);
  C.register("mouth-detail", 91, () => `
    <g fill="none" stroke="#181818" stroke-linecap="round">
      <path d="M195 316 Q204 319 213 316" stroke-width="1.15" opacity=".52"/>
      <path d="M199 320 Q204 321 208 320" stroke-width=".85" opacity=".28"/>
    </g>`);
  C.register("hair-back-detail", 1, s => s.hairStyle === "long" ? `
    <g fill="none" stroke="#181818" stroke-linecap="round" stroke-width="1.7" opacity=".8">
      <path d="M84 233 Q77 312 42 407 Q62 397 80 386
        M94 258 Q88 340 65 412 M110 286 Q106 361 87 406
        M325 238 Q330 317 358 410 Q336 404 321 390
        M314 269 Q322 351 339 414 M298 301 Q302 369 320 403"/>
    </g>
    <g fill="#fff" opacity=".13">
      <path d="M78 279 Q73 347 45 402 Q67 375 78 329 Z
        M333 286 Q341 352 358 398 Q337 371 333 324 Z"/>
    </g>` : ``);
  C.register("hair-front-detail", 101, s => {
    if (s.hairStyle === "long") return `
      <g fill="#181818" opacity=".18">
        <path d="M207 15 Q191 55 151 93 Q184 73 207 40 Q222 72 254 99
          Q224 61 207 15Z"/>
        <path d="M79 189 Q90 254 70 313 Q92 285 98 239 Q87 232 79 189Z"/>
        <path d="M334 177 Q343 269 307 319 Q335 302 341 257 Z"/>
      </g>
      <g fill="none" stroke="#181818" stroke-linecap="round" stroke-linejoin="round">
        <g stroke-width="1.35" opacity=".7">
          <path d="M188 23 Q120 33 92 99 M180 34 Q126 54 105 111
            M198 42 Q171 101 122 130
            M229 24 Q286 35 315 95 M237 39 Q288 64 309 117
            M217 49 Q237 108 285 142"/>
          <path d="M84 204 Q92 260 73 305 M333 203 Q337 260 317 307"/>
        </g>
        <g stroke-width=".8" opacity=".55">
          <path d="M162 35 Q114 54 94 110 M187 46 Q160 92 119 120
            M256 38 Q301 61 318 119 M227 55 Q249 108 294 137"/>
        </g>
      </g>
      <g fill="#fff" opacity=".20">
        <path d="M168 36 Q116 58 101 123 Q115 80 168 36Z
          M245 37 Q291 61 312 128 Q292 85 245 37Z"/>
      </g>`;
    if (s.hairStyle === "ponytail") return `
      <g fill="none" stroke="#181818" stroke-width="1.25" stroke-linecap="round" opacity=".7">
        <path d="M198 25 Q150 51 110 119 M224 32 Q184 83 126 123
          M256 40 Q219 84 173 111 M281 54 Q248 86 215 102"/>
      </g>
      <path d="M332 97 Q341 97 347 105 L344 119 Q338 110 329 108Z"
        fill="#272a43" stroke="#181818" stroke-width="2" stroke-linejoin="round"/>
      <path d="M336 100 Q342 103 345 109" fill="none" stroke="#fff" stroke-width="1.2" opacity=".35"/>
      <path d="M163 39 Q118 62 95 119 Q112 71 163 39Z" fill="#fff" opacity=".18"/>
    `;
    return `
      <g fill="none" stroke="#181818" stroke-linecap="round" stroke-width="1.2" opacity=".65">
        <path d="M159 27 Q112 52 91 107 M171 39 Q146 97 112 131
          M198 25 Q227 82 288 116 M184 47 Q218 101 266 123"/>
      </g>
      <g fill="#fff" opacity=".15">
        <path d="M155 34 Q112 56 94 116 Q107 71 155 34Z
          M205 34 Q280 49 311 113 Q272 65 205 34Z"/>
      </g>`;
    return `
      <g fill="none" stroke="#181818" stroke-linecap="round" stroke-width="1.2" opacity=".65">
        <path d="M180 26 Q115 40 92 101 M197 40 Q170 96 125 130
          M230 25 Q289 42 317 105 M220 46 Q244 104 291 137"/>
      </g>
      <g fill="#fff" opacity=".15">
        <path d="M165 36 Q116 58 101 123 Q115 80 165 36Z
          M244 36 Q291 61 312 128 Q292 85 244 36Z"/>
      </g>`;
  });
})(globalThis.SVGCharacter);
