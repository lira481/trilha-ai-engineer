"use client";

import { useSyncExternalStore } from "react";
import { allDays } from "./roadmap";

type Flags = Record<string, boolean>;
type Saved = { days: Flags; goals: Flags; notes: Record<string, string> };
type Notice = { text: string; undo?: () => void };
export type State = Saved & { ready: boolean; notice: Notice | null };

/** O progresso mora só neste navegador. Não há conta nem servidor. */
const KEY = "trilha-ai-engineer";
const empty: Saved = { days: {}, goals: {}, notes: {} };
const initial: State = { ...empty, ready: false, notice: null };
let state = initial;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

const flags = (keys: string[]): Flags => Object.fromEntries(keys.map((k) => [k, true]));
const on = (f: Flags) => Object.keys(f).filter((k) => f[k]).sort();

/**
 * Dias que viraram descanso depois de o site estar no ar, em ordem. Cada um empurrou os estudos seguintes
 * para o próximo dia de estudo. O progresso salvo antes disso anda junto, para ficar no mesmo conteúdo.
 */
const delays = ["2026-12-22"];
const moveKey = (key: string, from: string) =>
  /^\d{4}-\d\d-\d\d$/.test(key) && key >= from ? (allDays.find((d) => d.date > key)?.date ?? key) : key;
const catchUp = (saved: Saved, applied: number): Saved =>
  delays.slice(applied).reduce(({ days, goals, notes }, from) => {
    const move = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [moveKey(k, from), v]));
    return { days: move(days), goals, notes: move(notes) };
  }, saved);

const toFile = ({ days, goals, notes }: Saved) => ({
  adiamentos: delays.length,
  dias: on(days),
  metas: on(goals),
  anotacoes: Object.fromEntries(Object.entries(notes).filter(([, body]) => body)),
});

/** Lê o mesmo formato do navegador e do arquivo de cópia. Devolve null se não for uma cópia da trilha. */
export function parse(text: string): Saved | null {
  try {
    const { adiamentos, dias, metas, anotacoes } = JSON.parse(text);
    const texts = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
    if (!texts(dias) || !texts(metas) || !anotacoes || typeof anotacoes !== "object" || !texts(Object.values(anotacoes))) return null;
    const saved = { days: flags(dias), goals: flags(metas), notes: anotacoes };
    return catchUp(saved, typeof adiamentos === "number" ? adiamentos : 0);
  } catch {
    return null;
  }
}

function read() {
  let saved: Saved | null = null;
  try {
    saved = parse(localStorage.getItem(KEY) ?? "");
  } catch {
    // Navegador com armazenamento bloqueado: a primeira gravação mostra o aviso.
  }
  set({ ...(saved ?? empty), ready: true });
}

function save(patch: Partial<Saved>) {
  set({ ...patch, notice: null });
  try {
    localStorage.setItem(KEY, JSON.stringify(toFile(state)));
  } catch {
    set({ notice: { text: "Este navegador não deixou salvar. Use Salvar cópia para não perder o progresso." } });
  }
}

let started = false;
const subscribe = (l: () => void) => {
  listeners.add(l);
  if (!started) {
    started = true;
    read();
    // Mantém iguais as outras abas abertas e a página recuperada pelo botão voltar.
    addEventListener("storage", (e) => (e.key === KEY || e.key === null) && read());
    addEventListener("pageshow", (e) => e.persisted && read());
  }
  return () => listeners.delete(l);
};
export const useProgress = () => useSyncExternalStore(subscribe, () => state, () => initial);

export const setDay = (day: string, done: boolean) => save({ days: { ...state.days, [day]: done } });
export const setGoal = (id: string, done: boolean) => save({ goals: { ...state.goals, [id]: done } });
export const setNote = (id: string, body: string) => save({ notes: { ...state.notes, [id]: body } });
export const dismissNotice = () => set({ notice: null });

export function downloadCopy() {
  const now = new Date();
  const data = { exportado_em: now.toISOString(), ...toFile(state) };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = `trilha-${now.toLocaleDateString("sv")}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function restoreCopy(file: File) {
  const next = parse(await file.text());
  if (!next) {
    set({ notice: { text: "Este arquivo não é uma cópia da trilha." } });
    return;
  }
  const { days, goals, notes } = state;
  save(next);
  if (state.notice) return;
  const n = on(next.days).length;
  set({ notice: { text: `Cópia restaurada, com ${n} ${n === 1 ? "dia concluído" : "dias concluídos"}.`, undo: () => save({ days, goals, notes }) } });
}

/** Dias de estudo seguidos. Folga não quebra, e o dia de hoje só conta depois de concluído. */
export function streak(done: Flags, today: string) {
  const past = allDays.filter((d) => d.date <= today).map((d) => d.date);
  if (past.at(-1) === today && !done[today]) past.pop();
  let n = 0;
  while (past.length && done[past.pop()!]) n++;
  return n;
}
