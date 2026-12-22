"use client";

import { AnimatePresence, motion } from "motion/react";
import { dismissNotice, useProgress } from "@/lib/progress";

/** Aviso no rodapé. Um <dialog> modal bloqueia o resto da página, então o painel mostra o seu próprio. */
export function Notice() {
  const { notice } = useProgress();
  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          role="alert"
          className="glass fixed bottom-6 left-1/2 z-30 w-max max-w-[calc(100%-32px)] rounded-[30px] py-2 pr-2 pl-5 text-[15px] text-ink"
          initial={{ opacity: 0, y: 20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 20, x: "-50%" }}
        >
          <span className="flex items-center gap-2">
            <span className="mr-1">{notice.text}</span>
            {notice.undo && <button type="button" className="h-11 rounded-full bg-well px-4 font-semibold" onClick={notice.undo}>Desfazer</button>}
            <button type="button" className="h-11 rounded-full bg-well px-4 font-semibold" onClick={dismissNotice}>Fechar</button>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
