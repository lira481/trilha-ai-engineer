"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useState } from "react";
import { glide } from "@/lib/glide";
import { streak, useProgress } from "@/lib/progress";
import { allDays, allWeeks, currentMonth, fullMonths, months as publicMonths, shortDate } from "@/lib/roadmap";
import { useToday } from "@/lib/today";
import { Panel } from "./panel";
import { Ring } from "./ring";
import { MonthBranch, type Origin } from "./tree";

const required = allWeeks.flatMap((w) => w.goals.filter((g) => g.required));
const ease = [0.2, 0.7, 0.2, 1] as const;

export function Trail() {
  const today = useToday();
  const { days, goals, secret, status } = useProgress();
  const months = secret ? fullMonths(secret.overlay) : publicMonths;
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
    publicMonths.forEach((m) => io.observe(document.getElementById(m.id)!));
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
    if (publicMonths.some((m) => m.id === id)) goMonth(id);
  });
  useEffect(() => {
    openHash();
    addEventListener("hashchange", openHash);
    return () => removeEventListener("hashchange", openHash);
  }, []);

  return (
    <>
      <nav aria-label="Meses" className="sticky top-3 z-20 mx-auto flex w-fit max-w-[calc(100%-24px)] items-center gap-1 rounded-full p-1.5 glass">
        <ul className="flex min-w-0 overflow-x-auto [scrollbar-width:none]">
          {months.map((m) => (
            <li key={m.id} data-month={m.index}>
              <button
                type="button"
                onClick={() => goMonth(m.id)}
                aria-current={seen === m.id || undefined}
                className={`relative h-11 rounded-full px-3.5 text-[15px] whitespace-nowrap transition-colors ${seen === m.id ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}
              >
                {seen === m.id && (
                  <motion.span layoutId="mes-visivel" className="absolute inset-0 -z-10 rounded-full" style={{ background: "color-mix(in srgb, var(--c) 20%, transparent)" }} transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                {m.name}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={goToday} className="h-11 shrink-0 rounded-full bg-ink px-5 text-[15px] font-semibold text-bg">Hoje</button>
      </nav>

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <header className="flex flex-col items-center pt-[clamp(40px,8vh,96px)] text-center">
          <motion.h1 className="display max-w-[900px] text-[clamp(44px,8.2vw,96px)]" initial={{ y: 24 }} animate={{ y: 0 }} transition={{ duration: 0.9, ease }}>
            AI Engineer, do Python ao primeiro agente
          </motion.h1>
          <motion.dl aria-busy={status === "loading"} className="mt-12 flex aria-busy:opacity-40 transition-opacity duration-500 flex-wrap items-center justify-center gap-x-14 gap-y-6" initial={{ y: 24 }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.08, ease }}>
            <div className="flex items-center gap-4 text-left">
              <Ring value={done / allDays.length} size={64} width={6} />
              <div className="flex flex-col-reverse">
                <dt className="text-[15px] text-muted">{done} de {allDays.length} dias</dt>
                <dd className="display text-[34px]">{percent}%</dd>
              </div>
            </div>
            <div className="flex flex-col-reverse text-left">
              <dt className="text-[15px] text-muted">{run === 1 ? "dia seguido" : "dias seguidos"}</dt>
              <dd className="display text-[34px]">{run}</dd>
            </div>
            <div className="flex flex-col-reverse text-left">
              <dt className="text-[15px] text-muted">metas obrigatórias</dt>
              <dd className="display text-[34px]">{required.filter((g) => goals[g.id]).length}/{required.length}</dd>
            </div>
          </motion.dl>
          <button type="button" onClick={goToday} className="mt-10 rounded-full bg-accent px-7 py-3.5 text-[17px] font-semibold text-on transition-transform duration-300 hover:scale-[1.03]">
            {next.date === today ? "Hoje" : shortDate(next.date)} · {next.title}
          </button>
          <motion.i className="mt-12 block h-28 w-0.5 origin-top rounded bg-line" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1.1, delay: 0.35, ease }} aria-hidden />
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
        {panel && <Panel key="painel" months={months} id={panel.id} origin={panel.origin} go={(id) => setPanel({ ...panel, id })} close={() => setPanel(null)} />}
      </AnimatePresence>
    </>
  );
}
