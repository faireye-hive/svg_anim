import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const context = vm.createContext({});
for (const [, name, code] of html.matchAll(/<script>\n\/\* ([^*]+) \*\/\n([\s\S]*?)<\/script>/g)) {
  if (name !== "src/ui.js" && name !== "src/speech.js") vm.runInContext(code, context, { filename: name });
}
const C = context.SVGCharacter;
const state = new C.CharacterEngine({});
const allIds = new Set();
let count = 0;
// Cross-pair every head and eye with alternating hair, gaze, expression and both
// sides. Include single-degree samples around the old 60° handoff.
for (const faceStyle of C.choices.faceStyle) for (const eyeStyle of C.choices.eyeStyle) {
  const hairStyle = C.choices.hairStyle[count % C.choices.hairStyle.length];
  for (const headYaw of [-90, -61, -60, -59, -1, 0, 1, 59, 60, 61, 90]) {
    const preset = {
      hairStyle, faceStyle, eyeStyle, headYaw,
      headTilt: headYaw === 0 ? 0 : 10,
      gaze: headYaw < 0 ? "left" : "right",
      expression: headYaw < 0 ? "angry" : "happy",
      eyesClosed: count % 2 === 0
    };
    const prefix = "composed-" + count + "-";
    const svg = C.renderSVG(preset, prefix);
    assert.doesNotMatch(svg, /undefined|NaN|Infinity/);
    assert.match(svg, /data-component="face"/);
    const local = new Set();
    for (const [, id] of svg.matchAll(/\bid="([^"]+)"/g)) {
      assert.match(id, new RegExp("^" + prefix));
      assert.ok(!allIds.has(id), "ID SVG duplicado: " + id);
      allIds.add(id);
      local.add(id);
    }
    for (const [, id] of svg.matchAll(/url\(#([^)]*)\)/g)) {
      assert.ok(local.has(id), "Referência SVG sem alvo: " + id);
    }
    if (Math.abs(headYaw) === 90) {
      state.update(preset);
      const restored = C.validate(JSON.parse(state.exportJSON()));
      for (const key of Object.keys(preset)) assert.equal(restored[key], preset[key]);
      assert.equal(state.exportSVG(), C.renderSVG(restored, state.prefix));
    }
    count++;
  }
}
console.log(count + " combinações de rosto, olhos e penteado aprovadas, com controle de IDs e ida e volta em JSON.");
