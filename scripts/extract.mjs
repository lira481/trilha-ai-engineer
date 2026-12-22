// Extrai o conteúdo do painel antigo sem reescrever nada.
// Uso: node scripts/extract.mjs <caminho do index.html>
// - content/roadmap.json: versão pública, vai para o repositório
// - private/overlay.json: textos completos dos trechos ocultos, NÃO vai para o repositório
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const html = readFileSync(process.argv[2], "utf8");
const line = html.split("\n").find((l) => l.startsWith("const MONTHS="));
if (!line) throw new Error("MONTHS não encontrado");
const months = new Function(`${line};return MONTHS`)();
const sha = (v) => createHash("sha256").update(JSON.stringify(v)).digest("hex");

// Só remove trechos; nunca troca palavras. O que sai aqui aparece para o dono, vindo do banco.
const hide = (s) =>
  s
    .replace(/ \([^()]*R\$[^()]*\)/g, "")
    .replace(/ [^.]*\bR\$[^.]*\./g, "")
    .replace(/, que conversam com a XP/g, "")
    .replace(/ [^.]*\bXP\b[^.]*\./g, "");

const overlay = {};
const walk = (v, path) => {
  if (typeof v === "string") {
    const pub = hide(v);
    if (pub !== v) overlay[path] = v;
    return pub;
  }
  if (Array.isArray(v)) return v.map((x, i) => walk(x, `${path}/${i}`));
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, `${path}/${k}`)]));
  return v;
};
const pub = months.map((m) => walk(m, m.id));

mkdirSync("private", { recursive: true });
writeFileSync("content/roadmap.json", JSON.stringify(pub, null, 1) + "\n");
writeFileSync("content/checksums.json", JSON.stringify({ original: sha(months), publico: sha(pub) }, null, 1) + "\n");
writeFileSync("private/overlay.json", JSON.stringify(overlay, null, 1) + "\n");
console.log(Object.entries(overlay).map(([p]) => p).join("\n"));
