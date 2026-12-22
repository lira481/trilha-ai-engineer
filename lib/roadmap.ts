import raw from "@/content/roadmap.json";

export type Link = { label: string; url: string; certificate: boolean; paid: boolean };
export type Goal = { id: string; text: string; required: boolean };
export type Day = {
  date: string;
  title: string;
  text: string;
  links: Link[];
  stop?: string;
  certificate?: string;
  project?: string;
};
export type Entry = { kind: "day"; day: Day } | { kind: "off"; from: string; to: string; label: string };
export type Week = {
  id: string;
  name: string;
  title: string;
  start: string;
  end: string;
  hours: string;
  focus: string;
  topics: string[];
  goals: Goal[];
  project: string;
  materials: Link[];
  entries: Entry[];
};
export type Month = { id: string; index: number; name: string; title: string; start: string; end: string; weeks: Week[] };

type RawLink = [label: string, url: string, note?: string];
type RawMonth = {
  id: string; n: string; t: string; ini: string; fim: string;
  W: { id: string; n: string; t: string; ini: string; fim: string; h: string; foco: string; top: string[]; g: [string, string, number][]; proj: string; res: RawLink[] }[];
  DAYS: Record<string, [title: string, text: string, links: RawLink[], stop?: string]>;
  PROJ: Record<string, string>;
  CERTDAY: Record<string, string>;
  OFF: Record<string, string>;
};

const toLink = ([label, url]: RawLink): Link => ({
  label,
  url,
  certificate: /^(Alura|Coursera): /.test(label),
  paid: /^Pago:/.test(label),
});

const pad = (n: number) => String(n).padStart(2, "0");
export const parseDate = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const shortDate = (key: string) => `${key.slice(8)}/${key.slice(5, 7)}`;
const weekdays = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
export const weekday = (key: string) => weekdays[parseDate(key).getDay()];

function entriesOf(m: RawMonth, start: string, end: string): Entry[] {
  const out: Entry[] = [];
  for (const d = parseDate(start); dateKey(d) <= end; d.setDate(d.getDate() + 1)) {
    const k = dateKey(d);
    const off = m.OFF[k];
    if (off) {
      const last = out.at(-1);
      if (last?.kind === "off" && last.label === off) last.to = k;
      else out.push({ kind: "off", from: k, to: k, label: off });
      continue;
    }
    const raw = m.DAYS[k];
    if (!raw) continue;
    out.push({
      kind: "day",
      day: {
        date: k,
        title: raw[0],
        text: raw[1],
        links: raw[2].map(toLink),
        stop: raw[3],
        certificate: m.CERTDAY[k],
        project: m.PROJ[k],
      },
    });
  }
  return out;
}

/** Devolve os trechos ocultos ao lugar deles. O caminho é "m1/DAYS/2026-12-22/2/0/0". */
function withOverlay(source: RawMonth[], overlay: Record<string, string>): RawMonth[] {
  const copy = structuredClone(source);
  for (const [path, text] of Object.entries(overlay)) {
    const [id, ...keys] = path.split("/");
    const last = keys.pop()!;
    let node = copy.find((m) => m.id === id) as unknown as Record<string, unknown> | undefined;
    for (const k of keys) node = node?.[k] as Record<string, unknown> | undefined;
    if (node) node[last] = text;
  }
  return copy;
}

const build = (overlay: Record<string, string>): Month[] => withOverlay(raw as unknown as RawMonth[], overlay).map((m, index) => ({
  id: m.id,
  index,
  name: m.n,
  title: m.t,
  start: m.ini,
  end: m.fim,
  weeks: m.W.map((w) => ({
    id: w.id,
    name: w.n,
    title: w.t,
    start: w.ini,
    end: w.fim,
    hours: w.h,
    focus: w.foco,
    topics: w.top,
    goals: w.g.map(([id, text, required]) => ({ id, text, required: Boolean(required) })),
    project: w.proj,
    materials: w.res.map(toLink),
    entries: entriesOf(m, w.ini, w.fim),
  })),
}));

/** Versão pública. Datas e ids são iguais nas duas versões; só alguns textos mudam. */
export const months = build({});

let cached: { overlay: Record<string, string>; months: Month[] } | undefined;
/** Versão completa, para o dono. */
export function fullMonths(overlay: Record<string, string>) {
  if (cached?.overlay !== overlay) cached = { overlay, months: build(overlay) };
  return cached.months;
}

export const daysOf = (m: Month): Day[] =>
  m.weeks.flatMap((w) => w.entries.flatMap((e) => (e.kind === "day" ? [e.day] : [])));
export const allDays: Day[] = months.flatMap(daysOf);
export const allWeeks: Week[] = months.flatMap((m) => m.weeks);
export const monthOfDay = (date: string) => months.find((m) => date >= m.start && date <= m.end);
export const currentMonth = (today: string) =>
  monthOfDay(today) ?? (today < months[0].start ? months[0] : months[months.length - 1]);
