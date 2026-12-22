"use client";

import NextLink from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { setDay, setGoal, setNote, useOwner, useProgress } from "@/lib/progress";
import { allDays, allWeeks, daysOf, monthOfDay, shortDate, weekday, type Day, type Link, type Month, type Week } from "@/lib/roadmap";
import { Arrow, Check, Chevron, Close } from "./icons";
import { Problem } from "./problem";
import type { Origin } from "./tree";

const Badge = ({ children }: { children: string }) => (
  <span className="shrink-0 rounded-full bg-well px-2.5 py-0.5 text-[13px] text-muted">{children}</span>
);

function Links({ items }: { items: Link[] }) {
  return (
    <ul className="divide-y divide-[var(--hairline)] overflow-hidden rounded-2xl bg-well">
      {items.map((l) => {
        const body = (
          <>
            <span className="min-w-0 flex-1 text-[16px] font-medium">{l.label}</span>
            {l.certificate && <Badge>certificado</Badge>}
            {l.paid && <Badge>pago</Badge>}
          </>
        );
        const cls = "flex min-h-12 items-center gap-2.5 px-4 py-3";
        return (
          <li key={l.label + l.url}>
            {l.url.startsWith("#") ? (
              <NextLink href={l.url === "#areas" ? "/areas" : "/visao-geral"} className={`${cls} transition-colors hover:bg-well`}>{body}</NextLink>
            ) : (
              <a href={l.url} target="_blank" rel="noopener noreferrer" className={`${cls} transition-colors hover:bg-well`}>
                {body}
                <Arrow className="size-4 shrink-0 text-month-text" />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Note({ id, label, placeholder }: { id: string; label: string; placeholder: string }) {
  const { notes, unsaved } = useProgress();
  const value = notes[id] ?? "";
  return (
    <label className="block">
      <span className="mb-2 flex justify-between text-[15px] font-semibold">
        {label}
        <span className="font-normal text-muted" aria-live="polite">{unsaved ? "Salvando…" : value && "Salvo"}</span>
      </span>
      <textarea
        id={`nota-${id}`}
        rows={3}
        maxLength={20000}
        value={value}
        placeholder={placeholder}
        onChange={(e) => setNote(id, e.target.value)}
        className="block w-full resize-y rounded-2xl bg-well px-4 py-3 text-[16px] placeholder:text-muted"
      />
    </label>
  );
}

function DayBody({ day }: { day: Day }) {
  const done = Boolean(useProgress().days[day.date]);
  const owner = useOwner();
  return (
    <>
      <p className="text-[16px] text-muted">
        {weekday(day.date)}, {shortDate(day.date)}
        {weekday(day.date) === "domingo" && " · Domingo: estudo normal; se atrasou, use para recuperar"}
      </p>
      <h2 id="painel-titulo" className="display mt-1 pr-10 text-[clamp(28px,4vw,38px)]">{day.title}</h2>
      <p className="mt-5 text-[18px] leading-relaxed">{day.text}</p>
      {day.stop && (
        <p className="mt-5 rounded-2xl px-5 py-4 text-[17px]" style={{ background: "color-mix(in srgb, var(--c) 13%, transparent)" }}>
          <b className="font-semibold text-month-text">Pare aqui:</b> {day.stop}
        </p>
      )}
      {(day.certificate || day.project) && (
        <ul className="mt-5 space-y-1 text-[16px]">
          {day.certificate && <li><b className="font-semibold">Certificado → LinkedIn:</b> {day.certificate}</li>}
          {day.project && <li><b className="font-semibold">Projeto → GitHub:</b> {day.project}</li>}
        </ul>
      )}
      <div className="mt-6"><Links items={day.links} /></div>
      {owner ? (
        <>
          <div className="mt-6"><Note id={day.date} label="Anotação do dia" placeholder="O que travou, o que ficou claro…" /></div>
          <button
            type="button"
            aria-pressed={done}
            onClick={() => setDay(day.date, !done)}
            className={`mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold transition-colors ${done ? "pop bg-well text-month-text" : "bg-month-text text-on"}`}
          >
            {done && <Check className="size-5" />}
            {done ? "Dia concluído" : "Concluir o dia"}
          </button>
        </>
      ) : (
        done && <p className="mt-6 flex items-center gap-2 font-semibold text-month-text"><Check className="size-5" /> Dia concluído</p>
      )}
    </>
  );
}

function WeekBody({ week }: { week: Week }) {
  const { goals } = useProgress();
  const owner = useOwner();
  const prev = allWeeks[allWeeks.findIndex((w) => w.id === week.id) - 1];
  const pending = prev?.goals.some((g) => g.required && !goals[g.id]);
  return (
    <>
      <p className="text-[16px] text-muted">
        {week.name} · {shortDate(week.start)} a {shortDate(week.end)} · {week.hours}
      </p>
      <h2 id="painel-titulo" className="display mt-1 pr-10 text-[clamp(28px,4vw,38px)]">{week.title}</h2>
      <p className="mt-5 text-[18px] leading-relaxed">{week.focus}</p>
      {owner && pending && (
        <p className="mt-4 text-[15px] text-muted">
          Ainda faltam metas obrigatórias da {prev.name}. Termine-as antes de começar aqui (o domingo existe para isso).
        </p>
      )}
      <h3 className="mt-7 mb-1 text-[19px] font-semibold">Metas para passar de semana</h3>
      <ul>
        {week.goals.map((g) => (
          <li key={g.id}>
            <label className="flex min-h-12 items-start gap-3 py-2.5">
              <input type="checkbox" className="peer sr-only" disabled={!owner} checked={Boolean(goals[g.id])} onChange={(e) => setGoal(g.id, e.target.checked)} />
              <span className="mt-px grid size-6 shrink-0 place-items-center rounded-full text-transparent ring-2 ring-line ring-inset transition-colors peer-checked:bg-month-text peer-checked:text-on peer-checked:ring-0 peer-focus-visible:outline-3 peer-focus-visible:outline-month">
                <Check className="size-3.5" />
              </span>
              <span className="flex-1">{g.text}</span>
              {!g.required && <Badge>extra</Badge>}
            </label>
          </li>
        ))}
      </ul>
      <h3 className="mt-6 mb-2 text-[19px] font-semibold">O que estudar</h3>
      <ul className="list-disc space-y-1 pl-5 marker:text-month">{week.topics.map((t) => <li key={t}>{t}</li>)}</ul>
      <h3 className="mt-6 mb-2 text-[19px] font-semibold">Projeto</h3>
      <p>{week.project}</p>
      <h3 className="mt-6 mb-3 text-[19px] font-semibold">Materiais</h3>
      <Links items={week.materials} />
      {owner && (
        <div className="mt-6">
          <Note id={week.id} label="Anotações da semana" placeholder="O que travou, o que ficou claro, dúvidas para levar pro Claude…" />
        </div>
      )}
    </>
  );
}

const spring = { type: "spring", stiffness: 260, damping: 28 } as const;

export function Panel({ months, id, origin, go, close }: { months: Month[]; id: string; origin: Origin; go: (id: string) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [dir, setDir] = useState(0);
  const still = useReducedMotion();
  const day = months.flatMap(daysOf).find((d) => d.date === id);
  const week = months.flatMap((m) => m.weeks).find((w) => w.id === id);
  const month = monthOfDay(day?.date ?? week!.start)!;
  const items: string[] = day ? allDays.map((d) => d.date) : allWeeks.map((w) => w.id);
  const at = items.indexOf(id);
  const step = useCallback(
    (by: number) => {
      const next = items[at + by];
      if (!next) return;
      setDir(by);
      go(next);
    },
    [at, go, items],
  );

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    ref.current?.showModal();
    root.style.overflow = "hidden";
    root.style.paddingRight = `${gap}px`;
    return () => {
      root.style.overflow = "";
      root.style.paddingRight = "";
      back?.focus({ preventScroll: true });
    };
  }, []);

  const slide = still ? 0 : 46;
  return (
    <dialog
      ref={ref}
      data-month={month.index}
      aria-labelledby="painel-titulo"
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if ((e.target as Element).matches("textarea")) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <motion.div
        className="absolute inset-0 bg-[var(--scrim)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
      />
      <div className="pointer-events-none absolute inset-0 grid place-items-center p-3 sm:p-6">
        <motion.div
          className="glass pointer-events-auto relative flex max-h-[min(860px,100%)] w-full max-w-[640px] flex-col overflow-hidden rounded-[32px]"
          initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.55, x: (origin.x - window.innerWidth / 2) * 0.8, y: (origin.y - window.innerHeight / 2) * 0.8 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20, transition: { duration: 0.2 } }}
          transition={spring}
        >
          <button type="button" onClick={close} aria-label="Fechar" className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-well text-muted transition-colors hover:text-ink">
            <Close />
          </button>
          <div className="overflow-x-clip overflow-y-auto overscroll-contain" key={id}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={id}
                className="px-6 pt-8 pb-7 sm:px-10 sm:pt-10"
                initial={dir ? { opacity: 0, x: dir * slide } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={spring}
              >
                {day ? <DayBody day={day} /> : <WeekBody week={week!} />}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--hairline)] px-4 py-2 text-[15px] text-muted">
            <button type="button" disabled={at === 0} onClick={() => step(-1)} className="flex h-11 items-center gap-1 rounded-full px-3 hover:text-ink disabled:opacity-35">
              <Chevron className="size-4 rotate-90" /> Anterior
            </button>
            <button type="button" disabled={at === items.length - 1} onClick={() => step(1)} className="flex h-11 items-center gap-1 rounded-full px-3 hover:text-ink disabled:opacity-35">
              {day ? "Próximo dia" : "Próxima semana"} <Chevron className="size-4 -rotate-90" />
            </button>
          </div>
        </motion.div>
      </div>
      <Problem />
    </dialog>
  );
}
