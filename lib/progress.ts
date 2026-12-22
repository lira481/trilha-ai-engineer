"use client";

import { useSyncExternalStore } from "react";
import { allDays } from "./roadmap";
import { supabase } from "./supabase";

type Flags = Record<string, boolean>;
export type Secret = {
  overlay: Record<string, string>;
  steps: [string, string][];
  investment: { html: string };
  answers: { html: string };
  profile: { html: string };
};
export type State = {
  status: "loading" | "ready" | "error";
  days: Flags;
  goals: Flags;
  notes: Record<string, string>;
  /** Conta conectada. Só o dono recebe o conteúdo privado do banco, e é isso que libera a edição. */
  account: "checking" | "none" | "owner" | "other";
  secret: Secret | null;
  unsaved: boolean;
  problem: string | null;
};

const initial: State = {
  status: "loading", days: {}, goals: {}, notes: {}, account: "checking", secret: null, unsaved: false, problem: null,
};
let state = initial;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

const flags = (keys: string[]): Flags => Object.fromEntries(keys.map((k) => [k, true]));

async function loadPublic() {
  const [days, goals] = await Promise.all([
    supabase.from("day_progress").select("day"),
    supabase.from("goal_progress").select("goal_id"),
  ]);
  if (days.error || goals.error) {
    set({ status: "error", problem: "Não consegui carregar o progresso." });
    return;
  }
  set({ status: "ready", days: flags(days.data.map((d) => d.day)), goals: flags(goals.data.map((g) => g.goal_id)) });
}

async function loadPrivate() {
  const [content, notes] = await Promise.all([
    supabase.from("private_content").select("key,value"),
    supabase.from("notes").select("id,body"),
  ]);
  if (content.error || notes.error) {
    set({ account: "none", problem: "Não consegui carregar a sua conta." });
    return;
  }
  if (!content.data.length) {
    set({ account: "other" });
    return;
  }
  set({
    account: "owner",
    secret: Object.fromEntries(content.data.map((c) => [c.key, c.value])) as Secret,
    notes: { ...Object.fromEntries(notes.data.map((n) => [n.id, n.body])), ...Object.fromEntries(dirty) },
  });
}

let started = false;
function start() {
  if (started) return;
  started = true;
  void loadPublic();
  let user: string | null | undefined;
  supabase.auth.onAuthStateChange((_event, session) => {
    const next = session?.user.id ?? null;
    if (next === user) return;
    user = next;
    if (!next) set({ account: "none", secret: null, notes: {} });
    // A biblioteca trava se o banco for consultado dentro deste aviso.
    else setTimeout(loadPrivate, 0);
  });
  addEventListener("visibilitychange", () => document.hidden && void flushNotes());
  addEventListener("pagehide", () => void flushNotes());
  addEventListener("beforeunload", (e) => state.unsaved && e.preventDefault());
}

const subscribe = (l: () => void) => {
  start();
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useProgress = () => useSyncExternalStore(subscribe, () => state, () => initial);
export const useOwner = () => useProgress().account === "owner";

// Uma gravação por vez, na ordem dos cliques.
let queue: Promise<unknown> = Promise.resolve();
const FAILED = "Não consegui salvar. Confira a internet e tente de novo.";

type Result = PromiseLike<{ error: unknown }>;
function setFlag(field: "days" | "goals", id: string, on: boolean, save: () => Result) {
  set({ [field]: { ...state[field], [id]: on }, problem: null });
  queue = queue.then(async () => {
    const { error } = await save();
    if (error) set({ [field]: { ...state[field], [id]: !on }, problem: FAILED });
  });
}
export const setDay = (day: string, on: boolean) =>
  setFlag("days", day, on, () => {
    const t = supabase.from("day_progress");
    return on ? t.upsert({ day }, { ignoreDuplicates: true }) : t.delete().eq("day", day);
  });
export const setGoal = (goal_id: string, on: boolean) =>
  setFlag("goals", goal_id, on, () => {
    const t = supabase.from("goal_progress");
    return on ? t.upsert({ goal_id }, { ignoreDuplicates: true }) : t.delete().eq("goal_id", goal_id);
  });

const dirty = new Map<string, string>();
let timer: ReturnType<typeof setTimeout> | undefined;

export function setNote(id: string, body: string) {
  dirty.set(id, body);
  set({ notes: { ...state.notes, [id]: body }, unsaved: true });
  clearTimeout(timer);
  timer = setTimeout(flushNotes, 700);
}

export function flushNotes() {
  clearTimeout(timer);
  if (!dirty.size) return queue;
  const batch = [...dirty];
  queue = queue.then(async () => {
    const updated_at = new Date().toISOString();
    const { error } = await supabase.from("notes").upsert(batch.map(([id, body]) => ({ id, body, updated_at })));
    if (error) {
      set({ problem: FAILED });
      return;
    }
    // O que foi digitado durante a gravação continua pendente.
    for (const [id, body] of batch) if (dirty.get(id) === body) dirty.delete(id);
    set({ unsaved: dirty.size > 0, problem: null });
  });
  return queue;
}

export const dismissProblem = () => set({ problem: null });

export const signIn = () =>
  supabase.auth.signInWithOAuth({ provider: "github", options: { redirectTo: location.origin + location.pathname } });
export async function signOut() {
  await flushNotes();
  await supabase.auth.signOut();
}

export function exportData() {
  const on = (f: Flags) => Object.keys(f).filter((k) => f[k]).sort();
  const data = { exportado_em: new Date().toISOString(), dias: on(state.days), metas: on(state.goals), anotacoes: state.notes };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = `trilha-${data.exportado_em.slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Dias de estudo seguidos. Folga não quebra, e o dia de hoje só conta depois de concluído. */
export function streak(done: Flags, today: string) {
  const past = allDays.filter((d) => d.date <= today).map((d) => d.date);
  if (past.at(-1) === today && !done[today]) past.pop();
  let n = 0;
  while (past.length && done[past.pop()!]) n++;
  return n;
}
