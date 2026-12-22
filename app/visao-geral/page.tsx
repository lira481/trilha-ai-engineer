import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/page";
import pages from "@/content/pages.json";
import { months } from "@/lib/roadmap";

export const metadata: Metadata = { title: "Visão geral" };
const { title, lead, intro, steps, rule, marketTitle, marketIntro, market } = pages.overview;

export default function Page() {
  return (
    <main id="conteudo" className="mx-auto max-w-[1000px] px-4 pb-32 sm:px-6">
      <PageTitle title={title} intro={lead}>
        <p className="mt-4 text-lead leading-relaxed text-muted">{intro}</p>
      </PageTitle>
      <ol className="space-y-3">
        {steps.map(([when, text], i) => (
          <li key={when} className="card grid gap-x-8 gap-y-2 px-6 py-6 md:grid-cols-[200px_1fr]">
            <h2 className="text-lead font-semibold">{when}</h2>
            <div>
              <p>{text}</p>
              <Link href={`/#${months[i].id}`} className="mt-3 inline-flex h-11 items-center rounded-full bg-well px-5 text-note font-semibold">
                Ver o calendário do {months[i].name.toLowerCase()}
              </Link>
            </div>
          </li>
        ))}
      </ol>
      <section className="mt-20 max-w-[760px]">
        <h2 className="display text-head">{rule[0]}</h2>
        <p className="mt-4 text-lead leading-relaxed">{rule[1]}</p>
      </section>
      <section className="mt-20">
        <h2 className="display text-head">{marketTitle}</h2>
        <p className="mt-4 text-muted">{marketIntro}</p>
        <dl className="mt-8 space-y-4">
          {market.map(([name, share]) => (
            <div key={name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1.5 sm:grid-cols-[210px_1fr_64px]">
              <dt>{name}</dt>
              <dd className="font-semibold tabular-nums sm:order-last sm:text-right">{String(share).replace(".", ",")}%</dd>
              <div aria-hidden className="col-span-2 h-2.5 overflow-hidden rounded-full bg-well sm:col-span-1">
                <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
              </div>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
