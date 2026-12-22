import type { Metadata } from "next";
import { OwnerAnswers, PageTitle } from "@/components/page";
import pages from "@/content/pages.json";

export const metadata: Metadata = { title: "Áreas da IA" };

export default function Page() {
  return (
    <main className="mx-auto max-w-[1000px] px-4 pb-32 sm:px-6">
      <PageTitle title={pages.areas.title} intro={pages.areas.intro} />
      <ul className="space-y-3">
        {pages.areas.rows.map(([name, does, stack, fits, target]) => (
          <li key={name} className="card px-6 py-6 sm:px-8" data-month="0" data-today={Boolean(target)}>
            <h2 className="flex flex-wrap items-center gap-3 text-[22px] leading-tight font-semibold tracking-[-0.025em]">
              {name}
              {target && <span className="rounded-full bg-month-text px-3 py-1 text-[13px] tracking-normal text-on">seu alvo</span>}
            </h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-3">
              {[["O que faz no dia a dia", does], ["Stack principal", stack], ["Combina se você", fits]].map(([label, text]) => (
                <div key={label}>
                  <dt className="text-[14px] text-muted">{label}</dt>
                  <dd className="mt-0.5 text-[16px]">{text}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <OwnerAnswers />
    </main>
  );
}
