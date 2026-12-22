"use client";

import NextLink from "next/link";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { setDay, setGoal, setNote, useProgress } from "@/lib/progress";
import { allDays, allWeeks, monthOfDay, shortDate, weekday, type Day, type Link, type Week } from "@/lib/roadmap";
import { Arrow, Check, Chevron, Close } from "./icons";
import { Notice } from "./notice";
import type { Origin } from "./tree";

const Badge = ({ children }: { children: string }) => (
  <span className="shrink-0 rounded-full bg-well px-2.5 py-0.5 text-note text-muted">{children}</span>
);

function Links({ items }: { items: Link[] }) {
  return (
    <ul className="divide-y divide-[var(--hairline)] overflow-hidden rounded-2xl bg-well">
      {items.map((l) => {
        const body = (
          <>
            <span className="min-w-0 flex-1 text-body font-semibold">{l.label}</span>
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
                <Arrow className="size-4 shrink-0 text-muted" />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Note({ id, label, placeholder }: { id: string; label: string; placeholder: string }) {
  const value = useProgress().notes[id] ?? "";
  return (
    <label className="block">
      <span className="mb-2 flex justify-between text-note font-semibold">
        {label}
        <span className="font-normal text-muted" aria-live="polite">{value && "Salvo"}</span>
      </span>
      <textarea
        id={`nota-${id}`}
        rows={3}
        maxLength={20000}
        value={value}
        placeholder={placeholder}
        onChange={(e) => setNote(id, e.target.value)}
        className="block w-full resize-y rounded-2xl bg-well px-4 py-3 text-body placeholder:text-muted"
      />
    </label>
  );
}

function DayBody({ day }: { day: Day }) {
  const done = Boolean(useProgress().days[day.date]);
  return (
    <>
      <p className="pr-12 text-body text-muted">
        {weekday(day.date)}, {shortDate(day.date)}
        {weekday(day.date) === "domingo" && " · Domingo: estudo normal; se atrasou, use para recuperar"}
      </p>
      <h2 id="painel-titulo" className="display mt-1 pr-10 text-head">{day.title}</h2>
      <p className="mt-5 text-lead leading-relaxed">{day.text}</p>
      {day.stop && (
        <p className="mt-5 rounded-2xl bg-well px-5 py-4 text-body">
          <b className="font-semibold">Pare aqui:</b> {day.stop}
        </p>
      )}
      {(day.certificate || day.project) && (
        <ul className="mt-5 space-y-1 text-body">
          {day.certificate && <li><b className="font-semibold">Certificado → LinkedIn:</b> {day.certificate}</li>}
          {day.project && <li><b className="font-semibold">Projeto → GitHub:</b> {day.project}</li>}
        </ul>
      )}
      <div className="mt-6"><Links items={day.links} /></div>
      <div className="mt-6"><Note id={day.date} label="Anotação do dia" placeholder="O que travou, o que ficou claro…" /></div>
      <button
        type="button"
        aria-pressed={done}
        onClick={() => setDay(day.date, !done)}
        className={`mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full text-body font-semibold transition-colors ${done ? "pop bg-well text-accent" : "bg-accent text-on"}`}
      >
        {done && <Check className="size-5" />}
        {done ? "Dia concluído" : "Concluir o dia"}
      </button>
    </>
  );
}

function WeekBody({ week }: { week: Week }) {
  const { goals } = useProgress();
  const prev = allWeeks[allWeeks.findIndex((w) => w.id === week.id) - 1];
  const pending = prev?.goals.some((g) => g.required && !goals[g.id]);
  return (
    <>
      <p className="pr-12 text-body text-muted">
        {week.name} · {shortDate(week.start)} a {shortDate(week.end)} · {week.hours}
      </p>
      <h2 id="painel-titulo" className="display mt-1 pr-10 text-head">{week.title}</h2>
      <p className="mt-5 text-lead leading-relaxed">{week.focus}</p>
      {pending && (
        <p className="mt-4 text-note text-muted">
          Ainda faltam metas obrigatórias da {prev.name}. Termine-as antes de começar aqui (o domingo existe para isso).
        </p>
      )}
      <h3 className="mt-7 mb-1 text-lead font-semibold">Metas para passar de semana</h3>
      <ul>
        {week.goals.map((g) => (
          <li key={g.id}>
            <label className="flex min-h-12 items-start gap-3 py-2.5">
              <input type="checkbox" className="peer sr-only" checked={Boolean(goals[g.id])} onChange={(e) => setGoal(g.id, e.target.checked)} />
              <span className="mt-px grid size-6 shrink-0 place-items-center rounded-full text-transparent ring-2 ring-control ring-inset transition-colors peer-checked:bg-accent peer-checked:text-on peer-checked:ring-0 peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                <Check className="size-3.5" />
              </span>
              <span className="flex-1">{g.text}</span>
              {!g.required && <Badge>extra</Badge>}
            </label>
          </li>
        ))}
      </ul>
      <h3 className="mt-6 mb-2 text-lead font-semibold">O que estudar</h3>
      <ul className="list-disc space-y-1 pl-5 marker:text-muted">{week.topics.map((t) => <li key={t}>{t}</li>)}</ul>
      <h3 className="mt-6 mb-2 text-lead font-semibold">Projeto</h3>
      <p>{week.project}</p>
      <h3 className="mt-6 mb-3 text-lead font-semibold">Materiais</h3>
      <Links items={week.materials} />
      <div className="mt-6">
        <Note id={week.id} label="Anotações da semana" placeholder="O que travou, o que ficou claro, dúvidas para levar pro Claude…" />
      </div>
    </>
  );
}

const spring = { type: "spring", stiffness: 260, damping: 28 } as const;

export function Panel({ id, origin, go, close }: { id: string; origin: Origin; go: (id: string) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [dir, setDir] = useState(0);
  const still = useReducedMotion();
  // No celular o painel é uma folha que sobe de baixo e pode ser arrastada para fechar.
  const [sheet] = useState(() => matchMedia("(max-width: 639px)").matches);
  const drag = useDragControls();
  const day = allDays.find((d) => d.date === id);
  const week = allWeeks.find((w) => w.id === id);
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
      <div className="pointer-events-none absolute inset-0 grid items-end pt-4 sm:place-items-center sm:p-6">
        <motion.div
          className="glass pointer-events-auto relative flex h-full w-full flex-col overflow-hidden rounded-t-[20px] sm:h-auto sm:max-h-[min(860px,100%)] sm:max-w-[640px] sm:rounded-[20px]"
          initial={still ? { opacity: 0 } : sheet ? { y: "100%" } : { opacity: 0, scale: 0.55, x: (origin.x - window.innerWidth / 2) * 0.8, y: (origin.y - window.innerHeight / 2) * 0.8 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          exit={still ? { opacity: 0 } : sheet ? { y: "100%", transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } } : { opacity: 0, scale: 0.9, y: 20, transition: { duration: 0.2 } }}
          transition={sheet ? { type: "spring", stiffness: 320, damping: 36 } : spring}
          drag={sheet ? "y" : false}
          dragControls={drag}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 1 }}
          onDragEnd={(_, { offset, velocity }) => (offset.y > 120 || velocity.y > 500) && close()}
        >
          <div className="flex h-7 shrink-0 touch-none justify-center pt-2 sm:hidden" onPointerDown={(e) => drag.start(e)} aria-hidden>
            <i className="h-1 w-9 rounded-full bg-control" />
          </div>
          <button type="button" onClick={close} aria-label="Fechar" className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-[var(--chip)] text-muted transition-colors hover:text-ink">
            <Close />
          </button>
          <div className="flex-1 overflow-x-clip overflow-y-auto overscroll-contain" key={id}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={id}
                className="px-5 pt-3 pb-7 sm:px-10 sm:pt-10"
                initial={dir ? { opacity: 0, x: dir * slide } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={spring}
              >
                {day ? <DayBody day={day} /> : <WeekBody week={week!} />}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between border-t border-[var(--hairline)] px-4 py-2 text-note text-muted">
            <button type="button" disabled={at === 0} onClick={() => step(-1)} className="flex h-11 items-center gap-1 rounded-full px-3 hover:text-ink disabled:opacity-35">
              <Chevron className="size-4 rotate-90" /> Anterior
            </button>
            <button type="button" disabled={at === items.length - 1} onClick={() => step(1)} className="flex h-11 items-center gap-1 rounded-full px-3 hover:text-ink disabled:opacity-35">
              {day ? "Próximo dia" : "Próxima semana"} <Chevron className="size-4 -rotate-90" />
            </button>
          </div>
        </motion.div>
      </div>
      <Notice />
    </dialog>
  );
}
