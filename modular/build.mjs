import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.dirname(fileURLToPath(import.meta.url));
const scripts = [
  "src/core.js", "src/vector-model.js", "src/vector-geometry.js", "src/reference-views.js", "src/components/user-profile-data.js", "src/vector-editor.js", "src/components/base.js", "src/components/eyes.js",
  "src/components/expression.js", "src/components/hair/long.js",
  "src/components/hair/short.js", "src/components/hair/ponytail.js",
  "src/components/finish.js", "src/components/variants.js", "src/components/refined.js", "src/components/hair/studio.js", "src/components/anatomy.js", "src/components/mouth-studio.js", "src/components/wardrobe.js", "src/components/hair/asymmetric.js", "src/components/perspective.js", "src/components/user-profile.js", "src/speech.js", "src/ui.js"
];
const panel = await readFile(path.join(root, "src/vector-panel.html"), "utf8");
const template = (await readFile(path.join(root, "src/template.html"), "utf8")).replace("<!-- VECTOR PANEL -->",panel);
const css = await readFile(path.join(root, "src/style.css"), "utf8");
const js = await Promise.all(scripts.map(p => readFile(path.join(root, p), "utf8")));
if (js.some(s => /<\/script/i.test(s)) || /<\/style/i.test(css)) {
  throw new Error("Um arquivo contém uma tag de fechamento incompatível com a versão autossuficiente.");
}
const modular = template
  .replace("<!-- STYLE -->", '<link rel="stylesheet" href="src/style.css">')
  .replace("<!-- SCRIPTS -->", scripts.map(p => '<script src="' + p + '"></script>').join("\n"));
const standalone = template
  .replace("<!-- STYLE -->", "<style>\n" + css + "\n</style>")
  .replace("<!-- SCRIPTS -->", js.map((s, i) => "<script>\n/* " + scripts[i] + " */\n" + s + "\n</script>").join("\n"));
await mkdir(path.join(root, "dist"), { recursive: true });
await writeFile(path.join(root, "index.html"), modular);
await writeFile(path.join(root, "dist/index.html"), standalone);
console.log("Gerados index.html (modular) e dist/index.html (autossuficiente).");
