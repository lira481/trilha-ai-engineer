"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useState } from "react";
import { glide } from "@/lib/glide";
import { streak, useProgress } from "@/lib/progress";
import { allDays, allWeeks, currentMonth, months, shortDate } from "@/lib/roadmap";
import { useToday } from "@/lib/today";
import { Panel } from "./panel";
import { Ring } from "./ring";
import { MonthBranch, type Origin } from "./tree";

const required = allWeeks.flatMap((w) => w.goals.filter((g) => g.required));
const ease = [0.2, 0.7, 0.2, 1] as const;

export function Trail() {
  const today = useToday();
  const { days, goals, ready } = useProgress();
  const now = currentMonth(today);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [seen, setSeen] = useState(now.id);
  const [panel, setPanel] = useState<{ id: string; origin: Origin } | null>(null);
  const isOpen = (id: string) => toggled[id] ?? id === now.id;

  const done = allDays.filter((d) => days[d.date]).length;
  const percent = Math.round((100 * done) / allDays.length);
  const run = streak(days, today);
  const next = allDays.find((d) => d.date >= today) ?? allDays[allDays.length - 1];

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSeen(e.target.id)), { rootMargin: "-45% 0px -54% 0px" });
    months.forEach((m) => io.observe(document.getElementById(m.id)!));
    return () => io.disconnect();
  }, []);

  const show = (id: string) => setToggled((t) => ({ ...t, [id]: true }));
  const goToday = () => {
    show(currentMonth(next.date).id);
    glide(`dia-${next.date}`, "center");
  };
  const goMonth = (id: string) => {
    show(id);
    glide(id, "start");
  };

  // Links como /#m3 abrem o mês direto.
  const openHash = useEffectEvent(() => {
    const id = location.hash.slice(1);
    if (months.some((m) => m.id === id)) goMonth(id);
  });
  useEffect(() => {
    openHash();
    addEventListener("hashchange", openHash);
    return () => removeEventListener("hashchange", openHash);
  }, []);

  return (
    <>
      <nav aria-label="Meses" className="sticky top-3 z-20 mx-auto flex w-[calc(100%-24px)] max-w-[480px] items-center rounded-full p-1.5 glass sm:w-fit sm:max-w-none sm:gap-1">
        <ul className="flex min-w-0 flex-1">
          {months.map((m) => (
            <li key={m.id} className={seen === m.id ? "flex-none" : "min-w-0 flex-1"}>
              <button
                type="button"
                onClick={() => goMonth(m.id)}
                aria-current={seen === m.id || undefined}
                className={`relative h-11 w-full rounded-full text-note whitespace-nowrap sm:px-3.5 transition-colors ${seen === m.id ? "px-3.5 font-semibold text-ink" : "text-muted hover:text-ink"}`}
              >
                {seen === m.id && (
                  <motion.span layoutId="mes-visivel" className="absolute inset-0 -z-10 rounded-full bg-well" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                {/* No celular só o mês visível mostra a palavra, para os sete caberem sem rolar. */}
                <span className={seen === m.id ? "" : "max-sm:sr-only"}>Mês </span>{m.index + 1}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={goToday} className="h-11 shrink-0 rounded-full px-3 sm:px-4 text-note font-semibold text-accent">Hoje</button>
      </nav>

      <main id="conteudo" className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <header className="flex flex-col items-center pt-[clamp(28px,7vh,72px)] text-center">
          <motion.div aria-busy={!ready} className="flex items-center gap-x-6 transition-opacity sm:gap-x-16 duration-500 aria-busy:opacity-40" initial={{ y: 16 }} animate={{ y: 0 }} transition={{ duration: 0.5, ease }}>
            <Ring value={done / allDays.length} size={88} width={8} />
            <dl className="flex flex-col gap-1 sm:flex-row sm:gap-x-16">
              {[
                [`${done} de ${allDays.length} dias`, `${percent}%`],
                [run === 1 ? "dia seguido" : "dias seguidos", run],
                ["metas obrigatórias", `${required.filter((g) => goals[g.id]).length}/${required.length}`],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-row-reverse items-baseline justify-end gap-2 text-left sm:flex-col-reverse sm:items-start sm:gap-0">
                  <dt className="text-note text-muted">{label}</dt>
                  <dd className="display min-w-13 text-title sm:text-display">{value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <button type="button" onClick={goToday} className="mt-8 rounded-full bg-accent px-6 sm:mt-10 sm:px-7 py-3 text-body font-semibold text-on transition-transform duration-300 hover:scale-[1.03]">
            {next.date === today ? "Hoje" : shortDate(next.date)} · {next.title}
          </button>
          <p className="mt-4 text-note text-muted">Seu progresso fica salvo só neste navegador, sem conta.</p>
          <motion.i className="mt-6 block h-10 sm:mt-8 sm:h-16 w-0.5 origin-top rounded bg-line" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: 0.1, ease }} aria-hidden />
        </header>

        {months.map((m) => (
          <MonthBranch
            key={m.id}
            month={m}
            today={today}
            expanded={isOpen(m.id)}
            toggle={() => setToggled((t) => ({ ...t, [m.id]: !isOpen(m.id) }))}
            open={(id, origin) => setPanel({ id, origin })}
          />
        ))}
        <div className="h-32" />
      </main>

      <AnimatePresence>
        {panel && <Panel key="painel" id={panel.id} origin={panel.origin} go={(id) => setPanel({ ...panel, id })} close={() => setPanel(null)} />}
      </AnimatePresence>
    </>
  );
}
