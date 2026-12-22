// Extrai as páginas do menu do painel antigo.
// Uso: node scripts/extract-pages.mjs <caminho do index.html>, depois de scripts/extract.mjs
// - content/pages.json: público, vai para o repositório
// - private/seed.sql: investimento, perfil, respostas e trechos ocultos, só para o banco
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
const secret = {
  overlay,
  steps,
  investment: { html: investment },
  answers: { html: areasHtml.slice(areasHtml.lastIndexOf("<h2")) },
  profile: { html: clean(section("perfil")) },
};
const values = Object.entries(secret).map(([key, value]) => `('${key}', $j$${JSON.stringify(value)}$j$::jsonb)`);
writeFileSync(
  "private/seed.sql",
  `insert into public.private_content (key, value) values\n${values.join(",\n")}\non conflict (key) do update set value = excluded.value;\n`,
);
