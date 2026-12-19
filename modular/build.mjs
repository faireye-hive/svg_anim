import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parseArgs } from "node:util";
const { values: options } = parseArgs({options:{pages:{type:"boolean"},check:{type:"boolean"}}});
if (options.pages && options.check) throw new Error("Use --pages para atualizar ou --check para conferir.");
const root = path.dirname(fileURLToPath(import.meta.url));
const scripts = [
  "src/core.js", "src/vector-model.js", "src/vector-geometry.js", "src/reference-views.js", "src/components/user-profile-data.js", "src/vector-editor.js", "src/components/base.js", "src/components/eyes.js",
  "src/components/expression.js", "src/components/hair/long.js",
  "src/components/hair/short.js", "src/components/hair/ponytail.js",
  "src/components/finish.js", "src/components/variants.js", "src/components/refined.js", "src/components/hair/studio.js", "src/components/anatomy.js", "src/components/mouth-studio.js", "src/components/wardrobe.js", "src/components/hair/asymmetric.js", "src/components/hair/atelier.js", "src/components/perspective.js", "src/components/user-profile.js",
  "src/characters/ficha/catalog.js",
  ...["hair-back","neck","ears","face","eyes","eyebrows","nose","mouth","hair-front"]
    .map(part=>"src/characters/ficha/poses/frontal/"+part+".js"),
  "src/speech.js", "src/ui.js"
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
const outputs = [[path.join(root, "index.html"), modular], [path.join(root, "dist/index.html"), standalone]];
const pages = [path.join(root, "../index.html"), standalone];
if (options.check) {
  for (const [file, expected] of [...outputs, pages]) {
    const current = await readFile(file, "utf8").catch(error => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
    if (current !== expected) throw new Error(path.relative(root, file)+" desatualizado. Execute npm run build:pages.");
  }
  console.log("Arquivos gerados e página inicial do GitHub Pages conferidos.");
} else {
  await mkdir(path.join(root, "dist"), { recursive: true });
  for (const [file, expected] of options.pages ? [...outputs, pages] : outputs) {
    await writeFile(file, expected);
  }
  console.log(options.pages ? "Versões modular, autossuficiente e GitHub Pages atualizadas." :
    "Gerados index.html (modular) e dist/index.html (autossuficiente).");
}
