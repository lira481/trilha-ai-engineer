"use client";

import { useState } from "react";
import { useOwner } from "@/lib/progress";
import { daysOf, shortDate, type Month } from "@/lib/roadmap";

function message(m: Month) {
  const links = new Map<string, string>();
  for (const l of daysOf(m).flatMap((d) => d.links))
    if (l.url.startsWith("https:") && !links.has(l.url)) links.set(l.url, l.label.replace(/^Pago: /, ""));
  let text = `Revisão do ${m.name} (${shortDate(m.start)} a ${shortDate(m.end)}) do site Trilha AI Engineer. Vou começar este mês agora. Analise todos os cursos e materiais deste mês: veja se ainda existem, se os links e os certificados funcionam, se os preços dos pagos continuam dentro do orçamento e se ainda são as melhores opções. Se algum deve ser trocado ou atualizado, faça a troca no site antes de eu começar e me diga o que mudou.\n\nLinks do mês:\n`;
  for (const [url, label] of links) {
    const line = `- ${label}: ${url}\n`;
    if (new TextEncoder().encode(text + line).length > 3900) break;
    text += line;
  }
  return text.trim();
}

/** Lembrete de revisão mensal, só para o dono. */
export function Review({ month }: { month: Month }) {
  const [said, setSaid] = useState("");
  if (!useOwner()) return null;
  return (
    <div className="card mx-auto mb-6 max-w-[640px] px-6 py-5">
      <p className="text-[17px] font-semibold">Antes de começar o {month.name.toLowerCase()}</p>
      <p className="mt-1 text-[15px] text-muted">
        Cursos mudam, saem do ar ou ganham versão nova. Antes de começar o mês, peça ao Claude para conferir se todos os cursos, links e certificados ainda funcionam e se ainda são as melhores opções. Ele troca o que for preciso no site.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="h-11 rounded-full bg-well px-5 text-[15px] font-semibold"
          onClick={() =>
            navigator.clipboard.writeText(message(month)).then(
              () => setSaid("Mensagem copiada. Cole no chat do projeto Estudos para o Claude revisar o mês."),
              () => setSaid(`Não deu para copiar aqui. Escreva no chat do projeto: revise os cursos do ${month.name}.`),
            )
          }
        >
          Copiar a mensagem
        </button>
        <span aria-live="polite" className="text-[15px] text-muted">{said}</span>
      </div>
    </div>
  );
}
