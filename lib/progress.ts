"use client";

import { useSyncExternalStore } from "react";
import { allDays } from "./roadmap";

export type Progress = { days: Record<string, boolean>; goals: Record<string, boolean>; notes: Record<string, string> };

// Protótipo: guarda só neste navegador. Na etapa 4 esta camada passa a usar o Supabase.
const KEY = "trilha-prototipo";
const initial: Progress = { days: { "2026-12-17": true }, goals: {}, notes: {} };
let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function read(): Progress {
  if (!loaded) {
    loaded = true;
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) state = { ...initial, ...JSON.parse(saved) };
    } catch {
      // navegador sem armazenamento: segue em memória
    }
  }
  return state;
}

function update(next: Progress) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // idem
  }
  listeners.forEach((l) => l());
}

export const useProgress = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => initial,
  );

export const setDay = (date: string, done: boolean) => update({ ...read(), days: { ...read().days, [date]: done } });
export const setGoal = (id: string, done: boolean) => update({ ...read(), goals: { ...read().goals, [id]: done } });
export const setNote = (id: string, text: string) => update({ ...read(), notes: { ...read().notes, [id]: text } });

/** Dias de estudo seguidos. Folga não quebra, e o dia de hoje só conta depois de concluído. */
export function streak(done: Record<string, boolean>, today: string) {
  const past = allDays.filter((d) => d.date <= today).map((d) => d.date);
  if (past.at(-1) === today && !done[today]) past.pop();
  let n = 0;
  while (past.length && done[past.pop()!]) n++;
  return n;
}
