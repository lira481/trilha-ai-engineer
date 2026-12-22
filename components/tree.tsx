"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { setDay, useOwner, useProgress } from "@/lib/progress";
import { daysOf, shortDate, weekday, type Day, type Month, type Week } from "@/lib/roadmap";
import { Check, Chevron } from "./icons";
import { Review } from "./review";
import { Ring } from "./ring";

export type Origin = { x: number; y: number };
type Open = (id: string, origin: Origin) => void;

const spring = { type: "spring", stiffness: 210, damping: 26 } as const;
const originOf = (el: Element): Origin => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/** Linha do tronco: cresce até perto do fim da tela conforme a rolagem. */
function Trunk() {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const target = useMotionValue(0);
  const drawn = useSpring(target, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const measure = () => {
      const tree = ref.current?.parentElement?.getBoundingClientRect();
      if (tree?.height) target.set(Math.min(1, Math.max(0, (window.innerHeight * 0.92 - tree.top) / tree.height)));
    };
    // O tamanho da página muda quando um mês abre ou fecha, sem haver rolagem.
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", measure);
    };
  }, [target]);

  return <motion.i ref={ref} className="trunk" style={{ scaleY: still ? 1 : drawn }} />;
}

/** Trecho do tronco aceso na cor do mês. */
const Lit = ({ on }: { on: boolean }) => (
  <AnimatePresence initial={false}>
    {on && <motion.i className="lit" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} exit={{ scaleY: 0 }} transition={spring} />}
  </AnimatePresence>
);

function Mark({ children }: { children: string }) {
  return <span className="rounded-full bg-well px-2 py-0.5 text-[13px] font-medium text-muted">{children}</span>;
}

function DayRow({ day, side, today, open }: { day: Day; side: "left" | "right"; today: boolean; open: Open }) {
  const done = Boolean(useProgress().days[day.date]);
  const owner = useOwner();
  const still = useReducedMotion();
  const marks = [
    (day.certificate || day.links.some((l) => l.certificate)) && "Certificado",
    day.project && "Projeto",
    day.links.some((l) => l.paid) && "Pago",
  ].filter((m): m is string => Boolean(m));

  return (
    <div className="row" data-side={side} id={`dia-${day.date}`}>
      <Lit on={done} />
      <svg className="branch" viewBox="0 0 74 46" preserveAspectRatio="none" fill="none" aria-hidden>
        <motion.path
          d="M74 0C74 34 58 44 0 44"
          stroke={done || today ? "var(--c)" : "var(--line)"}
          strokeWidth={done || today ? 3 : 2}
          vectorEffect="non-scaling-stroke"
          initial={still ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "0px 0px -12% 0px" }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
        />
      </svg>
      <motion.div
        className="card relative self-start"
        data-today={today}
        data-done={done}
        initial={still ? false : { opacity: 0, x: side === "left" ? 26 : -26 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={{ ...spring, delay: 0.12 }}
      >
        <button
          type="button"
          className="block w-full rounded-[20px] py-4 pr-16 pl-5 text-left"
          onClick={(e) => open(day.date, originOf(e.currentTarget))}
        >
          <span className="block text-[14px] text-muted">
            <b className="font-semibold text-month-text">{today ? "Hoje" : shortDate(day.date)}</b> · {weekday(day.date)}
            {today && `, ${shortDate(day.date)}`}
          </span>
          <span className="mt-0.5 block text-[18px] leading-snug font-semibold tracking-[-0.02em]">{day.title}</span>
          {marks.length > 0 && <span className="mt-2 flex flex-wrap gap-1.5">{marks.map((m) => <Mark key={m}>{m}</Mark>)}</span>}
        </button>
        {owner ? (
          <button
            type="button"
            aria-pressed={done}
            aria-label={`${done ? "Desmarcar" : "Concluir"} ${shortDate(day.date)}, ${day.title}`}
            onClick={() => setDay(day.date, !done)}
            className="group absolute top-3 right-3 grid size-11 place-items-center rounded-full"
          >
            <span
              className={`grid size-7 place-items-center rounded-full transition-colors ${done ? "pop bg-month-text text-on" : "text-transparent ring-2 ring-line ring-inset group-hover:text-muted"}`}
            >
              <Check />
            </span>
          </button>
        ) : (
          done && (
            <span className="absolute top-5 right-5 grid size-7 place-items-center rounded-full bg-month-text text-on" role="img" aria-label="Concluído">
              <Check />
            </span>
          )
        )}
      </motion.div>
    </div>
  );
}

function WeekNode({ week, lit, open }: { week: Week; lit: boolean; open: Open }) {
  const { goals } = useProgress();
  const required = week.goals.filter((g) => g.required);
  const done = required.filter((g) => goals[g.id]).length;
  return (
    <div className="node-wide relative flex justify-center py-7 max-[760px]:justify-start">
      <Lit on={lit} />
      <div className="card relative w-full max-w-[460px]" style={{ borderRadius: 28 }}>
        <button
          type="button"
          className="flex w-full items-center gap-4 rounded-[28px] px-6 py-5 text-left"
          onClick={(e) => open(week.id, originOf(e.currentTarget))}
        >
          <Ring value={done / required.length} />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] text-muted">
              {week.name} · {shortDate(week.start)} a {shortDate(week.end)}
            </span>
            <span className="block text-[21px] leading-tight font-semibold tracking-[-0.025em]">{week.title}</span>
            <span className="mt-1 block text-[14px] text-muted">{done} de {required.length} metas</span>
          </span>
          <Chevron className="size-5 -rotate-90 text-muted" />
        </button>
      </div>
    </div>
  );
}

export function MonthBranch({ month, expanded, toggle, today, open }: { month: Month; expanded: boolean; toggle: () => void; today: string; open: Open }) {
  const { days } = useProgress();
  const list = daysOf(month);
  const done = list.filter((d) => days[d.date]).length;
  const still = useReducedMotion();
  let n = 0;
  // Folgas e semanas acendem quando o último dia de estudo antes delas foi concluído.
  const litBefore = (date: string) => Boolean(days[list.findLast((d) => d.date < date)?.date ?? ""]);

  return (
    <section data-month={month.index} id={month.id} className="aura" aria-labelledby={`${month.id}-t`}>
      <div className="relative flex justify-center">
        <h2 id={`${month.id}-t`} className="w-full max-w-[760px]">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={toggle}
            className="group flex w-full flex-col items-center rounded-[36px] px-4 py-8 text-center"
          >
            <span className="flex items-center gap-2 text-[19px] font-semibold text-month-text">
              {month.name}
              <Chevron className={`size-5 transition-transform duration-500 ${expanded ? "rotate-180" : ""}`} />
            </span>
            <span className="display mt-1 block text-[clamp(32px,5vw,56px)]">{month.title}</span>
            <span className="mt-4 text-[17px] text-muted">
              {shortDate(month.start)} a {shortDate(month.end)} · {done} de {list.length} dias · {Math.round((100 * done) / list.length)}%
            </span>
          </button>
        </h2>
      </div>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="tree"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: still ? 0 : 0.6, ease: [0.3, 0.8, 0.2, 1] }}
            style={{ overflow: "clip", overflowClipMargin: 60 }}
          >
            {month.index > 0 && (
              <p className="mx-auto max-w-[520px] px-5 pb-6 text-center text-[15px] text-muted">
                Prévia: no fim de cada mês o plano é ajustado conforme o que você realmente fez.
              </p>
            )}
            <Review month={month} />
            <div className="tree pb-10">
              <Trunk />
              {month.weeks.map((week) => (
                <div key={week.id}>
                  <WeekNode week={week} lit={litBefore(week.start)} open={open} />
                  {week.entries.map((e) =>
                    e.kind === "off" ? (
                      <div className="off" key={e.from}>
                        <Lit on={litBefore(e.from)} />
                        <span className="text-[14px] text-muted">
                          {shortDate(e.from)}{e.to !== e.from && ` a ${shortDate(e.to)}`} · {e.label}, folga
                        </span>
                      </div>
                    ) : (
                      <DayRow key={e.day.date} day={e.day} side={n++ % 2 ? "left" : "right"} today={e.day.date === today} open={open} />
                    ),
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {month.index < 6 && <div className="mx-auto h-20 w-0.5 bg-line max-[760px]:hidden" aria-hidden />}
    </section>
  );
}
