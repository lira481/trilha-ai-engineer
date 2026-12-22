// Extrai as páginas do menu do painel antigo.
// Uso: node scripts/extract-pages.mjs <caminho do index.html>, depois de scripts/extract.mjs
// - content/pages.json: público, vai para o repositório
// - private/trilha-privado.html: investimento, perfil, respostas e trechos ocultos, para o dono guardar no computador
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync(process.argv[2], "utf8");
const overlay = JSON.parse(readFileSync("private/overlay.json", "utf8"));

const constant = (name) => {
  const start = html.indexOf(`const ${name}=`);
  return new Function(`${html.slice(start, html.indexOf(";\n", start))};return ${name}`)();
};
const section = (id) => html.match(new RegExp(`<section data-v="${id}">([\\s\\S]*?)</section>`))[1].trim();
const pick = (s, re) => [...s.matchAll(re)].map((m) => m[1]);
const words = (id) => ({
  titles: pick(section(id), /<h[23][^>]*>([^<]*)<\/h/g),
  intros: pick(section(id), /<p class="sub"[^>]*>([^<]*)<\/p>/g),
});

// Só remove trechos com valores pagos; nunca troca palavras.
const hideStep = (s) => s.replace(/ Investimento: [^$]*\$ [\d.,]+ no Pix\./g, "").replace(/ \([^()]*R\$[^()]*\)/g, "");

const steps = constant("STEPS");
const overview = words("roadmap");
const areas = words("areas");
const courses = words("cursos");
const rule = section("roadmap").match(/<div class="rule"><b>([^<]*)<\/b>([^<]*)<\/div>/);

const pages = {
  overview: {
    title: overview.titles[0],
    intro: overview.intros[0],
    steps: steps.map(([when, text]) => [when, hideStep(text)]),
    rule: [rule[1], rule[2]],
    marketTitle: overview.titles[1],
    marketIntro: overview.intros[1],
    market: constant("MKT"),
  },
  areas: { title: areas.titles[0], intro: areas.intros[0], rows: constant("AREAS") },
  courses: { title: courses.titles[0], intro: courses.intros[0], rows: constant("CUR") },
};
if (/R\$|\bXP\b|superintendente/.test(JSON.stringify(pages))) throw new Error("trecho privado nas páginas públicas");
const header = html.match(/<h1>[^<]*<\/h1>\s*<p class="sub">([^<]*)<\/p>/)[1];
// A frase sobre tocar no calendário só vale para a tela antiga.
pages.overview.lead = header.replace(/ Escolha o mês no topo do calendário[^.]*\./, "");
writeFileSync("content/pages.json", JSON.stringify(pages, null, 1) + "\n");
const sums = JSON.parse(readFileSync("content/checksums.json", "utf8"));
sums.paginas = createHash("sha256").update(JSON.stringify(pages)).digest("hex");
writeFileSync("content/checksums.json", JSON.stringify(sums, null, 1) + "\n");

// Preenche as partes que o painel montava por script, com os mesmos textos.
let reserve = 0;
const bars = constant("INV")
  .map(([month, spent]) => {
    reserve += 200 - spent;
    const note = spent > 200 ? `usa a reserva; sobram R$ ${reserve}` : `reserva para a prova: R$ ${reserve}`;
    return `<div class="mk"><span>${month}</span><div class="bar"><div style="width:${Math.min(100, spent / 2)}%"></div></div><b>R$ ${spent}</b></div><p class="mut">${note}</p>`;
  })
  .join("");
const paid = constant("PAID")
  .map(([when, what, price, proof, url]) => `<tr><td data-l="Quando"><b>${when}</b></td><td data-l="O quê"><a href="${url}" target="_blank" rel="noopener">${what} ↗</a></td><td data-l="Preço">${price}</td><td data-l="Comprovante">${proof}</td></tr>`)
  .join("");
const clean = (s) => s.replace(/ style="[^"]*"/g, (m) => (m.includes("width:") ? m : ""));
const investment = clean(section("investir"))
  .replace('<div id="invbars"></div>', () => `<div>${bars}</div>`)
  .replace('<tbody id="paid"></tbody>', () => `<tbody>${paid}</tbody>`);
if (!investment.includes(bars) || !investment.includes(paid)) throw new Error("investimento incompleto");

const areasHtml = clean(section("areas"));
const answers = areasHtml.slice(areasHtml.lastIndexOf("<h2"));
const months = JSON.parse(readFileSync("content/roadmap.json", "utf8"));
const hidden = Object.entries(overlay).map(([path, text]) => {
  const [id, kind, key] = path.split("/");
  const month = months.find((m) => m.id === id);
  const where = kind === "W" ? month.W[key].n : `${key.slice(8)}/${key.slice(5, 7)}`;
  return `<li><b>${month.n}, ${where}:</b> ${text}</li>`;
});
const page = `<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Trilha AI Engineer: parte privada</title>
<style>
:root { color-scheme: light dark; --ink: light-dark(#1d1d1f, #f5f5f7); --muted: light-dark(#6a6a70, #a1a1a6); --line: light-dark(#e2e2e6, #333337); --accent: light-dark(#0071e3, #2997ff); }
body { max-width: 960px; margin: 0 auto; padding: 48px 24px 120px; background: light-dark(#fbfbfd, #000); color: var(--ink); font: 17px/1.5 system-ui, sans-serif; }
section { margin-bottom: 96px; }
h2 { font-size: clamp(30px, 5vw, 48px); letter-spacing: -0.03em; line-height: 1.1; margin: 0 0 20px; text-wrap: balance; }
h3 { font-size: 22px; margin: 40px 0 12px; }
a { color: var(--accent); }
li { margin-block: 8px; }
.sub, .mut { color: var(--muted); }
.mut { font-size: 15px; margin: 4px 0 14px; }
.grid2, .alt { display: grid; gap: 28px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); }
.mk { display: grid; grid-template-columns: 70px 1fr 80px; gap: 16px; align-items: center; margin-top: 18px; }
.bar { height: 10px; border-radius: 9px; background: var(--line); overflow: hidden; }
.bar div { height: 100%; background: var(--accent); }
table { width: 100%; border-collapse: collapse; font-size: 16px; }
th, td { text-align: left; vertical-align: top; padding: 12px 10px; border-bottom: 1px solid var(--line); }
</style>
<section>${investment}</section>
<section>${clean(section("perfil"))}</section>
<section>${answers}</section>
<section><h2>Visão geral, com os valores</h2><ul>${steps.map(([when, text]) => `<li><b>${when}:</b> ${text}</li>`).join("")}</ul></section>
<section><h2>Trechos que não aparecem no site</h2><ul>${hidden.join("")}</ul></section>
</html>
`;
writeFileSync("private/trilha-privado.html", page);
