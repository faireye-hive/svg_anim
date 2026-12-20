(function (C) {
  "use strict";
  const $ = id => document.getElementById(id);
  const engine = new C.CharacterEngine($("portrait"), C.readVectorDraft?.() || C.defaults);
  const hairIcons = {
    long: '<path d="M20 4C9 4 6 13 8 23L4 35q7-2 10-7h12q4 5 10 7l-4-12C34 13 30 4 20 4Z"/><path d="M10 19q7-3 10-11 3 8 10 11M14 29q6 5 12 0"/>',
    short: '<path d="M20 4C9 4 5 13 8 24l-2 5q5 0 9-4h10q5 5 9 4l-3-7C34 11 28 4 20 4Z"/><path d="M9 19q8-4 12-12 3 7 10 11M14 26q6 5 12 0"/>',
    ponytail: '<path d="M28 9q9-6 9 5-1 8 2 15-7-2-9-11"/><path d="M20 4C9 4 5 13 9 24l4 3 2-6h11l4 6q5-7 2-15C30 7 25 4 20 4Z"/><path d="M10 19q7-4 11-12 3 7 10 11M14 25q6 5 12 0"/>'
  };
  const hairLabels = { long: "Longo", short: "Curto", ponytail: "Rabo de cavalo", spiky:"Espetado", bob:"Chanel", swept:"Lateral", wavy:"Ondulado", undercut:"Undercut", bangs:"Franja longa", slick:"Penteado para trás", curtains:"Cortina", bun:"Coque", pigtails:"Maria-chiquinha", curls:"Cacheado", crop:"Curto texturizado", braid:"Trança lateral", mullet:"Mullet", asymmetricWaves:"Franja diagonal com cachos", himeLayers:"Hime em degraus", tideLob:"Ondas ao ombro", bald:"Sem cabelo" };
  const expressionLabels = { sad: "Triste", happy: "Feliz", angry: "Brava", neutral:"Neutra", surprised:"Surpresa", shy:"Tímida", fear:"Medo", crying:"Chorando" };
  const palettes = {
    hairColor: { label: "Cabelo", colors: ["#414b85", "#292833", "#724b3b", "#aeb3bf", "#151723", "#a34b48"] },
    eyeColor: { label: "Olhos", colors: ["#555555", "#414b85", "#72553c", "#478478", "#8a5e80"] },
    skinColor: { label: "Pele", colors: ["#f7f6f2", "#f1d6c2", "#d9a583", "#a66f50", "#754c3c"] },
    clothingColor: {label:"Roupa",colors:["#455671","#22232a","#d6d0c5","#914c58","#67796b","#927d5b"]},
    accentColor: {label:"Detalhes da roupa",colors:["#f0ebe2","#22232a","#a98758","#a35a68","#8297b0","#52685b"]}
  };
  const icon = key => '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + hairIcons[key] + '</svg>';
  function choice(key, value, label, picture = "") {
    return '<label class="choice"><input type="radio" name="' + key + '" value="' + value + '"><span>' + picture + label + '</span></label>';
  }
  $("hair-options").innerHTML = Object.keys(hairLabels).map(k => choice("hairStyle", k, hairLabels[k], C.renderSVG({hairStyle:k,expression:"neutral",hairColor:"#414b85"}, "thumb-"+k.toLowerCase()+"-"))).join("");
  $("expression-options").innerHTML = Object.keys(expressionLabels).map(k => choice("expression", k, expressionLabels[k])).join("");
  $("color-controls").innerHTML = Object.entries(palettes).map(([key, p]) =>
    '<div class="color-row" data-color="' + key + '">' +
      '<span class="color-label">' + p.label + '</span><div class="hex-field">' +
      '<input type="color" aria-label="Selecionar cor de ' + p.label.toLowerCase() + '">' +
      '<input type="text" maxlength="7" spellcheck="false" aria-label="Código hexadecimal de ' + p.label.toLowerCase() + '"></div>' +
      '<div class="swatches" aria-label="Paleta de ' + p.label.toLowerCase() + '">' +
      p.colors.map(c => '<button type="button" class="swatch" style="--swatch:' + c + '" data-value="' + c + '" aria-label="' + p.label + ' ' + c + '" title="' + c + '"></button>').join("") +
      '</div></div>'
  ).join("");

  let blinkTimer = null, autoTimer = null, blinking = false, autoBlink = false;
  function status(message) { $("status").textContent = message; }
  function clearTimers() {
    clearTimeout(blinkTimer); clearTimeout(autoTimer);
    blinkTimer = autoTimer = null;
    if (blinking) { blinking = false; engine.render(); }
  }
  function scheduleBlink() {
    clearTimeout(autoTimer);
    if (autoBlink && !C.isSheetFront(engine.state) && !engine.state.eyesClosed && !document.hidden) {
      autoTimer = setTimeout(blink, 3500 + Math.random() * 3000);
    }
  }
  function blink() {
    if (engine.state.eyesClosed || blinking) return;
    clearTimeout(autoTimer);
    blinking = true;
    engine.render({ eyesClosed: true });
    blinkTimer = setTimeout(() => {
      blinking = false;
      engine.render();
      scheduleBlink();
    }, 150);
  }
  const fields = {
    faceStyle:["Rosto","Original","Oval","Angular","Redondo","Coração","Quadrado","Diamante","Alongado","Suave","Pera","Queixo em V","Curto e largo"],
    eyeStyle:["Olhos","Original","Amendoado","Grande","Estreito","Afiado","Caído (tareme)","Alongado de raposa","Pálpebra pesada","Redondo de íris grande"],
    mouthStyle:["Boca","Original","Fina","Carnuda","Larga","Pequena","Suave","Madura","Arco do cupido","Sorriso com dentes","Sorriso largo","Sorriso lateral","Entreaberta","Caninos","Firme"],
    noseStyle:["Nariz","Original","Pequeno","Reto","Marcante","Arrebitado","Largo","Aquilino","Delicado","Simples (antigo)"],
    earStyle:["Orelhas","Original","Pequena","Pontuda","Arredondada","Lóbulo aderente","Proeminente","Alongada"],
    browStyle:["Sobrancelhas","Original","Fina","Grossa","Reta","Arqueada","Angular","Suave","Cheia","Curta"],
    bodyStyle:["Corpo","Original","Esguio","Feminino","Masculino","Atlético","Delicado","Robusto","Andrógino"],
    neckStyle:["Pescoço","Original","Fino","Alongado","Forte","Curto","Largo"],
    clothing:["Roupa","Sem roupa","Camiseta","Decote V","Regata","Gola alta","Camisa","Uniforme","Marinheiro","Moletom","Blazer","Jaqueta","Vestido","Ombro a ombro","Quimono"],
    gaze:["Olhar","Centro","Esquerda","Direita","Acima","Abaixo"]
  };
  const custom = $("custom-controls");
  if(custom && typeof custom.addEventListener === "function" && typeof document.querySelector === "function") {
    custom.innerHTML = Object.entries(fields).map(([key,labels]) => '<label class="variant-field">'+labels[0]+'<select id="variant-'+key+'">'+C.choices[key].map((v,i)=>'<option value="'+v+'">'+labels[i+1]+'</option>').join("")+'</select></label>').join("");
    for(const key of Object.keys(fields)) $("variant-"+key).addEventListener("change",e=>update({[key]:e.target.value}));
    $("male").addEventListener("click",()=>update({bodyStyle:"masculine",neckStyle:"strong",clothing:"shirt",faceStyle:"square",eyeStyle:"sharp",noseStyle:"strong",earStyle:"attached",browStyle:"bushy",mouthStyle:"thin",hairStyle:"undercut",expression:"neutral"}));
    $("female").addEventListener("click",()=>update({bodyStyle:"feminine",neckStyle:"slender",clothing:"dress",faceStyle:"heart",eyeStyle:"wide",noseStyle:"delicate",earStyle:"small",browStyle:"arched",mouthStyle:"full",hairStyle:"wavy",expression:"happy"}));
    $("randomize").addEventListener("click",()=>update(Object.fromEntries(Object.keys(fields).filter(k=>k!=="gaze").concat("hairStyle","expression").map(k=>[k,C.choices[k][Math.floor(Math.random()*C.choices[k].length)]]))));
    if(typeof C.bindSpeech==="function") C.bindSpeech(engine, $);
    $("portrait").addEventListener("pointermove",e=>{
      if(!$("follow").checked)return;
      const b=$("portrait").getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
      const gaze=x<.36?"left":x>.64?"right":y<.32?"up":y>.68?"down":"center";
      if(gaze!==engine.state.gaze)update({gaze});
    });
  }
  const posePresets=[
    ["pose-left-profile",-90],["pose-left-three",-45],["pose-front",0],
    ["pose-right-three",45],["pose-right-profile",90]
  ];
  if($("head-yaw")){
    $("head-yaw").addEventListener("input",e=>update({headYaw:Number(e.target.value)}));
    $("head-tilt").addEventListener("input",e=>update({headTilt:Number(e.target.value)}));
    for(const [id,headYaw] of posePresets) $(id).addEventListener("click",()=>update({headYaw}));
    $("head-center").addEventListener("click",()=>update({headYaw:0,headTilt:0}));
  }
  function sync() {
    const s = engine.state, sheet=C.isSheetFront(s);
    $("studio-workspace")?.setAttribute("data-sheet-front",String(sheet));
    $("character-classic")?.setAttribute("aria-pressed",String(!sheet));
    $("character-sheet")?.setAttribute("aria-pressed",String(sheet));
    const size=$("canvas-size");
    if(size){const bounds=C.canvasBounds(s,C.bodyCanvas(s));size.textContent=bounds.w+" × "+bounds.h;}
    if($("head-yaw")){
      $("head-yaw").value=String(s.headYaw);
      $("head-tilt").value=String(s.headTilt);
      $("head-yaw-value").textContent=s.headYaw+"°";
      $("head-tilt-value").textContent=s.headTilt+"°";
      for(const [id,angle] of posePresets) $(id).setAttribute("aria-pressed",String(s.headYaw===angle));
    }
    if($("hair-motion")) $("hair-motion").checked=s.hairMotion;
    if(custom) for(const key of Object.keys(fields)) $("variant-"+key).value=s[key];
    for (const key of ["hairStyle", "expression"]) {
      document.querySelectorAll('input[name="' + key + '"]').forEach(el => { el.checked = el.value === s[key]; });
    }
    $("eyes-closed").checked = s.eyesClosed;
    $("auto-blink").checked = autoBlink;
    $("blink").disabled = s.eyesClosed;
    for (const key of Object.keys(palettes)) {
      const row = document.querySelector('[data-color="' + key + '"]');
      row.querySelector('input[type="color"]').value = s[key];
      row.querySelector('input[type="text"]').value = s[key];
      row.querySelector('input[type="text"]').removeAttribute("aria-invalid");
      row.querySelectorAll(".swatch").forEach(el => el.setAttribute("aria-pressed", String(el.dataset.value === s[key])));
    }
    $("json-preview").textContent = engine.exportJSON();
  }
  function update(patch) {
    clearTimers();
    engine.update(patch);
    sync();
    scheduleBlink();
  }
  for (const key of ["hairStyle", "expression"]) {
    document.querySelectorAll('input[name="' + key + '"]').forEach(el => {
      el.addEventListener("change", () => { if (el.checked) update({ [key]: el.value }); });
    });
  }
  if($("hair-motion")) $("hair-motion").addEventListener("change",e=>update({hairMotion:e.target.checked}));
  $("eyes-closed").addEventListener("change", e => update({ eyesClosed: e.target.checked }));
  $("blink").addEventListener("click", blink);
  $("auto-blink").addEventListener("change", e => {
    clearTimers(); autoBlink = e.target.checked; scheduleBlink();
  });
  document.addEventListener("visibilitychange", () => {
    clearTimers(); scheduleBlink();
  });
  for (const key of Object.keys(palettes)) {
    const row = document.querySelector('[data-color="' + key + '"]');
    const picker = row.querySelector('input[type="color"]');
    const hex = row.querySelector('input[type="text"]');
    picker.addEventListener("input", () => update({ [key]: picker.value }));
    hex.addEventListener("input", () => hex.removeAttribute("aria-invalid"));
    hex.addEventListener("change", () => {
      const value = C.color(hex.value);
      if (!value) {
        hex.setAttribute("aria-invalid", "true");
        status("Use uma cor hexadecimal com seis dígitos.");
        return;
      }
      update({ [key]: value }); status("Cor atualizada.");
    });
    hex.addEventListener("blur", () => {
      if (!C.color(hex.value)) { hex.value = engine.state[key]; hex.removeAttribute("aria-invalid"); }
    });
    row.querySelectorAll(".swatch").forEach(el => el.addEventListener("click", () => update({ [key]: el.dataset.value })));
  }
  $("character-classic")?.addEventListener("click",()=>update({characterPreset:"classico"}));
  $("character-sheet")?.addEventListener("click",()=>update({characterPreset:"ficha-frente"}));
  $("reset").addEventListener("click", () => {
    autoBlink = false; update(C.defaults); C.writeVectorDraft?.(C.defaults); status("Estado inicial restaurado.");
  });
  $("export-svg").addEventListener("click", () => {
    const data = '<?xml version="1.0" encoding="UTF-8"?>\n' + engine.exportSVG();
    const url = URL.createObjectURL(new Blob([data], { type: "image/svg+xml;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "personagem.svg";
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status("SVG preparado para download.");
  });
  $("copy-json").addEventListener("click", async () => {
    const value = engine.exportJSON();
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard indisponível");
      await navigator.clipboard.writeText(value);
      status("JSON copiado."); return;
    } catch (_) {
      const previous = document.activeElement;
      const box = document.createElement("textarea");
      box.value = value; box.setAttribute("readonly", "");
      box.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(box); box.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch (_) {}
      box.remove(); if (previous && previous.focus) previous.focus();
      if (copied) { status("JSON copiado."); return; }
      $("json-details").open = true;
      const range = document.createRange(); range.selectNodeContents($("json-preview"));
      const selection = window.getSelection();
      if (selection) { selection.removeAllRanges(); selection.addRange(range); }
      status("Selecione o JSON exibido e use Ctrl+C ou Cmd+C.");
    }
  });
  $("load-json").addEventListener("click", () => $("json-file").click());
  $("json-file").addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 2097152) throw new Error("O arquivo excede 2 MB.");
      const parsed = JSON.parse(await file.text());
      update(C.validate(parsed)); C.writeVectorDraft?.(engine.state);
      status("Configuração carregada.");
    } catch (error) {
      status("Não foi possível carregar o JSON. " + error.message);
    } finally { e.target.value = ""; }
  });
  sync();
  if(C.bindVectorEditor && typeof document.createElementNS==="function") C.bindVectorEditor(engine,$,update);
})(globalThis.SVGCharacter);
