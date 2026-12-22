"use client";

import { useSyncExternalStore } from "react";
import { dateKey } from "./roadmap";

const subscribe = (l: () => void) => {
  const t = setInterval(l, 60_000);
  return () => clearInterval(t);
};

/** Data local de hoje. Vazia no HTML do servidor, que não sabe o fuso do visitante. */
export const useToday = () => useSyncExternalStore(subscribe, () => dateKey(new Date()), () => "");
