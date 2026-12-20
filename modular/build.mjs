import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { parseArgs } from "node:util";
import vm from "node:vm";
const { values: options } = parseArgs({options:{pages:{type:"boolean"},check:{type:"boolean"}}});
if (options.pages && options.check) throw new Error("Use --pages para atualizar ou --check para conferir.");
const root = path.dirname(fileURLToPath(import.meta.url));
const scripts = [
  "src/core.js", "src/vector-model.js", "src/vector-geometry.js", "src/reference-views.js", "src/components/user-profile-data.js", "src/vector-editor.js", "src/components/base.js", "src/components/eyes.js",
  "src/components/expression.js", "src/components/hair/long.js",
  "src/components/hair/short.js", "src/components/hair/ponytail.js",
  "src/components/finish.js", "src/components/variants.js", "src/components/refined.js", "src/components/hair/studio.js", "src/components/anatomy.js", "src/components/mouth-studio.js", "src/components/wardrobe.js", "src/components/hair/asymmetric.js", "src/components/hair/atelier.js", "src/components/perspective.js", "src/components/user-profile.js",
  "src/characters/ficha/catalog.js",
  ...["hair","neck","ears","face","eyes","eyebrows","nose","mouth"]
    .map(part=>"src/characters/ficha/parts/"+part+".js"),
  ...["hair-back","neck","face","ears","eyebrows","eyes","nose","mouth","hair-front"]
    .map(part=>"src/characters/ficha/poses/esquerda30/"+part+".js"),
  "src/characters/ficha/poses/esquerda30/palette.js",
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
// Export the same geometric parts used by the selectors without bundling a raster.
const vectorContext=vm.createContext({});
scripts.forEach((name,i)=>{
  if(name!=="src/speech.js"&&name!=="src/ui.js")
    vm.runInContext(js[i],vectorContext,{filename:name});
});
const api=vectorContext.SVGCharacter;
const art=api.validate({expression:"neutral",skinColor:"#ffffff",hairColor:"#bdbbbc"});
const iris=api.renderSVG(art,"asset-").match(/<linearGradient id="asset-irisGrad"[\s\S]*?<\/linearGradient>/)[0].replace("asset-irisGrad","irisGrad");
const parts={
  "cabeca-limpa":"face",olhos:"eyes",boca:"mouth",nariz:"nose",orelhas:"ears",
  sobrancelhas:"eyebrows",pescoco:"neck","cabelo-frente":"hair-front","cabelo-atras":"hair-back"
};
const assetDir=path.join(root,"assets/ficha/frontal");
const assets=Object.entries(parts).map(([name,key])=>[
  path.join(assetDir,name+".svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">
  <title>${name} · ficha frontal</title>
  ${key==="eyes"?"<defs>"+iris+"</defs>\n  ":""}<g id="${key}">${api.fichaParts[key](art)}</g>
</svg>
`
]);
if (options.check) {
  for (const [file, expected] of [...outputs, pages, ...assets]) {
    const current = await readFile(file, "utf8").catch(error => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
    if (current !== expected) throw new Error(path.relative(root, file)+" desatualizado. Execute npm run build:pages.");
  }
  console.log("Arquivos gerados e página inicial do GitHub Pages conferidos.");
} else {
  await Promise.all([mkdir(path.join(root, "dist"), { recursive: true }),mkdir(assetDir,{recursive:true})]);
  for (const [file, expected] of options.pages ? [...outputs, pages, ...assets] : [...outputs,...assets]) {
    await writeFile(file, expected);
  }
  console.log(options.pages ? "Versões modular, autossuficiente e GitHub Pages atualizadas." :
    "Gerados index.html (modular) e dist/index.html (autossuficiente).");
}
