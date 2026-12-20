(function (root) {
  "use strict";
  const C = root.SVGCharacter = {};
  const defaults = Object.freeze({
    hairStyle: "long", hairColor: "#414b85", eyeColor: "#555555",
    skinColor: "#f7f6f2", expression: "sad", eyesClosed: false, faceStyle: "original", eyeStyle: "original", mouthStyle: "original", noseStyle: "original", earStyle: "original", browStyle: "original", gaze: "center", viseme: "rest", hairMotion: false, headYaw: 0, headTilt: 0, bodyStyle: "original", neckStyle: "original", clothing: "none", vectorEdits: Object.freeze([]), vectorOffsets: Object.freeze([]), clothingColor: "#455671", accentColor: "#f0ebe2"
  });
  const choices = Object.freeze({
    hairStyle: Object.freeze(["long", "short", "ponytail", "spiky", "bob", "swept", "wavy", "undercut", "bangs", "slick", "curtains", "bun", "pigtails", "curls", "crop", "braid", "mullet", "asymmetricWaves", "himeLayers", "tideLob", "bald","ficha"]),
    expression: Object.freeze(["sad", "happy", "angry", "neutral", "surprised", "shy", "fear", "crying"]),
    faceStyle: ["original","oval","angular","round","heart","square","diamond","long","soft","pear","tapered","compact","ficha"], eyeStyle: ["original","almond","wide","narrow","sharp","droop","fox","hooded","roundIris","ficha"], mouthStyle: ["original","thin","full","wide","petite","soft","mature","cupid","smile","grin","smirk","parted","fanged","firm","ficha"], noseStyle: ["original","small","straight","strong","button","broad","aquiline","delicate","simple","ficha"], earStyle: ["original","small","pointed","rounded","attached","prominent","elongated","ficha"], browStyle: ["original","thin","thick","straight","arched","angled","soft","bushy","short","ficha"], gaze: ["center","left","right","up","down"], viseme: ["rest","a","e","i","o","u","m","f","l","s"], bodyStyle:["original","slender","feminine","masculine","athletic","delicate","stocky","androgynous"], neckStyle:["original","slender","long","strong","short","wide","ficha"], clothing:["none","tee","vneck","tank","turtleneck","shirt","uniform","sailor","hoodie","blazer","leather","dress","offshoulder","kimono"]
  });
  const colorKeys = ["hairColor", "eyeColor", "skinColor", "clothingColor", "accentColor"];
  function color(value) {
    if (typeof value !== "string") return null;
    const v = value.trim().replace(/^#/, "");
    return /^[0-9a-f]{6}$/i.test(v) ? "#" + v.toLowerCase() : null;
  }
  function validate(input, base = defaults) {
    if (!input || typeof input !== "object" || Array.isArray(input))
      throw new TypeError("A configuração deve ser um objeto JSON.");
    // Migrate the old whole-character switch into independently selectable parts.
    if (Object.hasOwn(input,"characterPreset")) {
      const {characterPreset,...rest}=input;
      if (!["classico","ficha-frente"].includes(characterPreset)) throw new TypeError("Personagem anterior inválido.");
      const pieces=characterPreset==="ficha-frente"
        ? {hairStyle:"ficha",faceStyle:"ficha",eyeStyle:"ficha",mouthStyle:"ficha",noseStyle:"ficha",earStyle:"ficha",browStyle:"ficha",neckStyle:"ficha"}
        : {};
      input={...pieces,...rest};
      if(characterPreset==="ficha-frente") {
        // Earlier exports included the inactive classic values for every piece.
        for(const key of Object.keys(pieces))input[key]="ficha";
        input.expression="neutral";
      }
    }
    const next = { ...base };
    for (const key of Object.keys(input)) {
      const value = input[key];
      if (key === "vectorEdits") {
        if (!C.validateVectorEdits) throw new TypeError("Editor vetorial indisponível.");
        next[key] = C.validateVectorEdits(value);
      } else if (key === "vectorOffsets") {
        if (!C.validateVectorOffsets) throw new TypeError("Editor vetorial indisponível.");
        next[key] = C.validateVectorOffsets(value);
      } else if (colorKeys.includes(key)) {
        const normalized = color(value);
        if (!normalized) throw new TypeError("Cor inválida em " + key + ".");
        next[key] = normalized;
      } else if (Object.hasOwn(choices, key)) {
        if (!choices[key].includes(value)) throw new TypeError("Opção inválida em " + key + ".");
        next[key] = value;
      } else if (key === "headYaw" || key === "headTilt") {
        const limit = key === "headYaw" ? 90 : 15;
        if (typeof value !== "number" || !Number.isFinite(value) || Math.abs(value) > limit)
          throw new TypeError("Ângulo inválido em " + key + ".");
        next[key] = value;
      } else if (key === "eyesClosed" || key === "hairMotion") {
        if (typeof value !== "boolean") throw new TypeError("eyesClosed deve ser booleano.");
        next[key] = value;
      } else {
        throw new TypeError("Campo desconhecido: " + key);
      }
    }
    return next;
  }
  function shade(hex, amount) {
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return "#" + rgb.map(v => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)
      .toString(16).padStart(2, "0")).join("");
  }
  const components = new Map();
  C.register = function (id, layer, renderer) {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || !Number.isFinite(layer) || typeof renderer !== "function")
      throw new TypeError("Componente inválido.");
    if (components.has(id)) throw new Error("Componente duplicado: " + id);
    components.set(id, { layer, renderer });
    return C;
  };
  let serial = 0;
  function definitions(s, prefix) {
    return `<defs>
      <linearGradient id="${prefix}irisGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${shade(s.eyeColor, -59/85)}"/>
        <stop offset="48%" stop-color="${shade(s.eyeColor, -8/85)}"/>
        <stop offset="52%" stop-color="${shade(s.eyeColor, 0.7)}"/>
        <stop offset="100%" stop-color="${shade(s.eyeColor, 145/170)}"/>
      </linearGradient>
      <pattern id="${prefix}cheekHatch" width="5" height="5" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="5" stroke="#555" stroke-width=".95"/></pattern>
      <pattern id="${prefix}hatch" width="6" height="6" patternTransform="rotate(42 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#444444" stroke-width="1.1"/>
      </pattern>
    </defs>`;
  }
  C.renderSVG = function (input = defaults, prefix = "character-") {
    const s = validate(input);
    if (!/^[a-z][a-z0-9-]*$/.test(prefix)) throw new TypeError("Prefixo inválido.");
    const layers = [...components.entries()].sort((a, b) => a[1].layer - b[1].layer);
    const extended = C.bodyCanvas && C.bodyCanvas(s);
    const bounds=C.canvasBounds?C.canvasBounds(s,extended):extended?{x:-50,y:0,w:508,h:612}:{x:0,y:0,w:400,h:500};
    const content = layers.map(([id, part]) => {
      const rendered = C.variant ? C.variant(id, s, part.renderer) : part.renderer(s);
      const edited = C.applyVectorEdits ? C.applyVectorEdits(id, s, rendered) : rendered;
      const body = edited.replace(/url\(#(irisGrad|hatch|cheekHatch|eye-clip-[01]|hair-front-grad|hair-rear-grad|hair-rear-clip|wardrobe-fabric|turn-hair-grad|turn-hair-rear-grad|side-eye-clip|styled-eye-(?:[01]|side|profile)|(?:p30|v30)-[a-z0-9-]+)\)/g, (_, name) => "url(#" + prefix + name + ")").replace(/id="(eye-clip-[01]|hair-front-grad|hair-rear-grad|hair-rear-clip|wardrobe-fabric|turn-hair-grad|turn-hair-rear-grad|side-eye-clip|styled-eye-(?:[01]|side|profile)|(?:p30|v30)-[a-z0-9-]+)"/g, (_, name) => 'id="'+prefix+name+'"');
      if(["clothing","turned-neck","turned-ear"].includes(id)&&!body)return "";
      const offset=C.vectorOffset?.(id,s);
      const transform=offset?` transform="translate(${offset.x} ${offset.y})"`:"";
      return `<g id="${prefix}${id}" data-component="${id}"${transform}>${body}</g>`;
    }).filter(Boolean).join("\n");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}" width="${bounds.w}" height="${bounds.h}" role="img" aria-label="Retrato vetorial de personagem">
      <title>Personagem SVG</title>
      ${definitions(s, prefix)}
      <rect ${bounds.x?'x="'+bounds.x+'" ':""}${bounds.y?'y="'+bounds.y+'" ':""}width="${bounds.w}" height="${bounds.h}" fill="#f7f6f2"/>
      ${content}
    </svg>`;
  };
  C.CharacterEngine = class {
    constructor(container, initial = defaults) {
      this.container = container;
      this.prefix = "character-" + (++serial) + "-";
      this.state = validate(initial);
      this.render();
    }
    update(patch) {
      this.state = validate(patch, this.state);
      this.render();
      return { ...this.state };
    }
    render(temporary = null) {
      const state = temporary ? validate(temporary, this.state) : this.state;
      // Só entram no SVG componentes locais e valores validados.
      const markup=C.renderSVG(state,this.prefix);
      // Keep the live hair nodes mounted during gaze, blinking and lip movement.
      const current=this.container.querySelector?.("svg");
      const signature=[state.hairStyle,state.hairColor,state.hairMotion,state.headYaw,state.headTilt,state.faceStyle,C.bodyCanvas?.(state),state.clothing==="none",JSON.stringify(state.vectorEdits),JSON.stringify(state.vectorOffsets)].join("|");
      if(current && signature===this.hairSignature && typeof DOMParser!=="undefined"){
        const next=new DOMParser().parseFromString(markup,"image/svg+xml").documentElement;
        const identity=node=>node.getAttribute("data-component")
          ? "component:"+node.getAttribute("data-component") : "element:"+node.localName;
        const children=Array.from(next.children),wanted=new Set(children.map(identity));
        for(const live of Array.from(current.children))if(!wanted.has(identity(live)))live.remove();
        let cursor=current.firstElementChild;
        for(const child of children){
          const key=identity(child);
          let live=Array.from(current.children).find(node=>identity(node)===key);
          const hair=child.getAttribute("data-component")?.startsWith("hair-");
          if(!live){
            live=document.importNode(child,true);current.insertBefore(live,cursor);
          }else{
            if(!hair&&live.outerHTML!==child.outerHTML){
              const replacement=document.importNode(child,true);live.replaceWith(replacement);
              if(cursor===live)cursor=replacement;live=replacement;
            }
            if(live!==cursor)current.insertBefore(live,cursor);
          }
          cursor=live.nextElementSibling;
        }
      }else this.container.innerHTML=markup;
      this.hairSignature=signature;
    }
    exportSVG() {
      // Recria a imagem a partir do estado permanente, mesmo durante uma piscada.
      return C.renderSVG(this.state, this.prefix);
    }
    exportJSON() { return JSON.stringify(this.state, null, 2); }
  };
  Object.assign(C, { defaults, choices, color, validate, shade });
})(globalThis);
