// Gera uma página única (dist/index.html) com o mesmo código do site, para revisar o visual.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import tailwind from "@tailwindcss/postcss";
import { build } from "esbuild";
import postcss from "postcss";

const css = readFileSync("app/globals.css", "utf8");
const styled = await postcss([tailwind()]).process(css, { from: "app/globals.css" });
const { outputFiles } = await build({
  stdin: {
    contents: `
      import "@fontsource-variable/inter/opsz.css";
      import "virtual:css";
      import { createRoot } from "react-dom/client";
      import { Trail } from "@/components/trail";
      createRoot(document.getElementById("root")).render(<Trail />);`,
    loader: "tsx",
    resolveDir: ".",
  },
  bundle: true,
  minify: true,
  write: false,
  outdir: "dist",
  jsx: "automatic",
  tsconfig: "tsconfig.json",
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".woff2": "dataurl" },
  plugins: [{
    name: "css",
    setup(b) {
      b.onResolve({ filter: /^virtual:css$/ }, () => ({ path: "css", namespace: "css" }));
      b.onLoad({ filter: /.*/, namespace: "css" }, () => ({ contents: styled.css, loader: "css" }));
    },
  }],
});
const out = (ext) => outputFiles.find((f) => f.path.endsWith(ext)).text;
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Protótipo da trilha</title>
<meta name="claude:search" content="Protótipo de um roadmap de estudos para AI Engineer em forma de árvore vertical, com meses, semanas e dias. A pessoa abre cada dia em um painel de vidro, marca o que concluiu e acompanha o progresso. Visual limpo, claro e escuro, com uma cor por mês.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${out(".css")}</style></head><body><div id="root"></div>
<script>${out(".js").replaceAll("</script", "<\\/script")}</script></body></html>
`);
