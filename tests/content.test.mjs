// Garante que o conteúdo do site é o mesmo do painel original.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const sha = (v) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
const months = json("../content/roadmap.json");
const sums = json("../content/checksums.json");
const overlayUrl = new URL("../private/overlay.json", import.meta.url);

test("o conteúdo público não mudou", () => assert.equal(sha(months), sums.publico));

test("7 meses, 29 semanas e 197 dias", () => {
  assert.equal(months.length, 7);
  assert.equal(months.flatMap((m) => m.W).length, 29);
  assert.equal(months.flatMap((m) => Object.keys(m.DAYS)).length, 197);
});

test("nenhum trecho privado no arquivo público", () =>
  assert.doesNotMatch(JSON.stringify([months, json("../content/pages.json")]), /R\$|\bXP\b|superintendente/));

test("as páginas do menu não mudaram", () => assert.equal(sha(json("../content/pages.json")), sums.paginas));

test("público + trechos ocultos = painel original", { skip: !existsSync(overlayUrl) }, () => {
  const full = structuredClone(months);
  for (const [path, text] of Object.entries(json("../private/overlay.json"))) {
    const [id, ...keys] = path.split("/");
    const last = keys.pop();
    keys.reduce((o, k) => o[k], full.find((m) => m.id === id))[last] = text;
  }
  assert.equal(sha(full), sums.original);
});
