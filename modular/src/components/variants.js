(function(C){
  const stroke = '#222027';
  const path = (d,fill='none',width=2) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const faces = {
    oval:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 C310 255 290 299 253 329 Q204 373 156 330 C116 300 96 250 86 185Z",
    angular:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 L307 265 Q302 290 282 312 L222 351 Q204 359 186 351 L126 312 Q106 290 101 265Z",
    round:"M86 185 C72 95 125 22 204 22 C283 22 336 95 320 188 Q329 266 282 310 Q244 344 204 348 Q158 346 119 313 Q77 270 86 185Z"
  };
  const styles = {
    spiky:["M76 198 Q53 146 75 113 L54 107 88 83 79 54 126 53 145 12 174 40 213 4 235 36 275 12 283 48 328 41 317 70 351 91 330 105 Q355 150 320 204 L311 147 286 105 269 145 232 83 219 129 181 74 150 133 136 100 105 153 92 207Z","M96 92 Q140 59 174 40 M180 76 L213 25 M232 83 L267 48 M286 105 L314 75"],
    bob:["M77 192 Q55 82 120 32 Q204 -8 290 34 Q352 86 335 202 L347 323 Q306 342 283 315 Q316 266 310 168 Q247 130 213 65 Q160 143 101 172 Q93 264 118 320 Q81 339 64 321Z","M88 151 Q98 65 177 31 M222 32 Q279 65 311 144 M81 226 Q90 290 78 316 M323 227 Q313 292 333 316"],
    swept:["M83 202 Q56 129 83 84 Q63 64 97 43 Q135 12 181 22 Q249 -9 309 44 Q350 75 340 132 L318 201 305 151 Q265 145 237 98 Q172 146 101 160 L91 205Z","M91 96 Q142 46 228 37 M106 130 Q184 88 237 61 M252 51 Q303 70 324 114"],
    wavy:["M78 199 Q49 158 77 114 Q52 67 104 44 Q132 6 179 29 Q223 -4 259 26 Q319 18 337 67 Q364 100 335 139 Q358 173 327 213 Q354 257 326 303 Q364 344 345 398 Q322 416 293 389 Q322 346 289 310 Q321 265 294 220 Q320 180 288 147 Q231 123 211 64 Q181 118 116 151 Q86 184 112 224 Q86 270 119 309 Q86 350 110 398 Q65 417 52 381 Q80 344 60 308 Q84 264 61 226Z","M98 97 Q88 56 160 38 M218 37 Q257 76 298 91 M79 218 Q98 258 76 298 M318 223 Q302 260 325 299"],
    undercut:["M83 196 Q69 138 90 80 Q111 33 168 30 Q222 1 306 26 Q346 37 339 84 Q326 127 307 142 L316 192 301 181 299 130 Q236 136 198 98 Q151 138 98 149 L94 196Z","M101 91 Q157 41 278 41 M118 120 Q194 69 304 58 M310 131 L320 161 M308 146 L317 177"]
  };
  for(const [key,[shape,lines]] of Object.entries(styles)){
    C.hairBack[key]=s=>key==='wavy'||key==='bob'?path("M89 116 Q200 -20 323 116 L345 315 Q205 385 62 315Z",C.shade(s.hairColor,-.2),3):'';
    C.hairFront[key]=s=>path(shape,s.hairColor,3)+`<path d="${lines}" fill="none" stroke="${C.shade(s.hairColor,-.55)}" stroke-width="2.5" stroke-linecap="round"/><path d="${lines}" transform="translate(2 -5)" fill="none" stroke="${C.shade(s.hairColor,.35)}" stroke-width="2" opacity=".65"/>`;
  }
  const eyeShapes={almond:"M-35 1 Q-8 -25 30 -4 Q10 26 -35 1Z",wide:"M-35 1 Q-12 -33 30 -4 Q14 32 -35 1Z",narrow:"M-35 1 Q-6 -14 30 -4 Q8 14 -35 1Z",sharp:"M-35 -6 Q-4 -20 30 5 Q5 15 -35 -6Z",original:"M-35 1 Q-8 -25 30 -4 Q10 26 -35 1Z"};
  function eyes(s){
    const d=eyeShapes[s.eyeStyle], dx={left:-9,right:9,center:0,up:0,down:0}[s.gaze],dy={up:-6,down:6}[s.gaze]||0;
    const ry=s.eyeStyle==='narrow'||s.eyeStyle==='sharp'?10:s.eyeStyle==='wide'?19:15;
    return [145,261].map((x,i)=>`<g transform="translate(${x} 204) scale(${i? -1:1} 1)">${path(d,'#fff',2.4)}<svg x="-19" y="-${ry}" width="38" height="${ry*2}" viewBox="-19 -${ry} 38 ${ry*2}" overflow="hidden"><g transform="translate(${i?-dx:dx} ${dy})"><ellipse rx="14" ry="${ry}" fill="url(#irisGrad)" stroke="${stroke}" stroke-width="1.2"/><ellipse rx="5" ry="${ry*.48}" fill="#171620"/><circle cx="-5" cy="-5" r="3.6" fill="white"/><circle cx="6" cy="4" r="1.4" fill="white"/></g></svg>${path('M-35 1 Q-8 -24 30 -4','none',s.eyeStyle==='sharp'?3:4)}${path('M-31 -2 L-40 -8','none',2)}</g>`).join('');
  }
  const expressions={neutral:0,surprised:-10,shy:4,fear:-6};
  function mouth(s){
    const w={thin:12,full:20,wide:27,original:17}[s.mouthStyle];
    const pose=s.viseme!=='rest'?s.viseme:s.expression==='surprised'?'o':s.expression==='fear'?'a':'m';
    const dims={a:[w,12],e:[w+5,6],o:[9,12],m:[w,1.5]}[pose];
    const [a,b]=dims;
    return `<g transform="translate(204 304)">${path(`M-${a} 0 Q0 -${b} ${a} 0 Q0 ${b*1.6} -${a} 0Z`,b>2?'#62424b':'#b47c78',2)}${b>3?path(`M-${a*.7} -1 Q0 ${b*.45} ${a*.7} -1`,'none',1):''}${b>5?`<ellipse cy="${b*.67}" rx="${a*.45}" ry="${b*.29}" fill="#d48787"/>`:''}</g>`;
  }
  C.variant=(id,s,original)=>{
    if(id==='face'&&faces[s.faceStyle]) return path(faces[s.faceStyle],s.skinColor,3.6);
    if(id==='eyes'&&!s.eyesClosed&&(s.eyeStyle!=='original'||s.gaze!=='center'))return eyes(s);
    if(id==='eye-detail'&&(s.eyeStyle!=='original'||s.gaze!=='center'))return '';
    if(id==='eye-white'&&(s.eyeStyle!=='original'||s.gaze!=='center'))return '';
    if(id==='mouth'&&(s.mouthStyle!=='original'||s.viseme!=='rest'||s.expression in expressions))return mouth(s);
    if(id==='nose'&&s.noseStyle!=='original')return path({small:'M204 248 Q198 261 204 264',straight:'M209 229 L198 260 Q202 266 211 263',strong:'M210 225 Q210 246 196 259 Q192 263 204 267 L214 263'}[s.noseStyle],'none',2)+`<circle cx="204" cy="266" r="1.5" fill="${stroke}"/>`;
    if(id==='eyebrows'&&(s.browStyle!=='original'||s.expression in expressions)){
      const y=expressions[s.expression]||0,th={thin:2,thick:7,straight:4,original:3}[s.browStyle];
      return `<g transform="translate(0 ${y})">${path('M108 169 Q145 147 181 153','none',th)}${path('M298 169 Q261 147 225 153','none',th)}</g>`;
    }
    if(id==='ears'&&s.earStyle!=='original')return [0,1].map(i=>`<g transform="${i?'translate(408 0) scale(-1 1)':''}">${path(s.earStyle==='pointed'?'M94 190 Q61 169 44 154 Q52 238 104 267Z':'M94 195 Q72 186 76 222 Q80 246 108 252Z',s.skinColor,2.8)}${path('M94 208 Q81 203 86 229 L98 240','none',1.5)}</g>`).join('');
    if(id==='ear-detail'&&s.earStyle!=='original'||id==='nose-detail'&&s.noseStyle!=='original'||id==='brow-detail'&&s.browStyle!=='original')return '';
    if(id==='hair-front-detail'&&!['long','short','ponytail'].includes(s.hairStyle))return '';
    return original(s);
  };
})(globalThis.SVGCharacter);
