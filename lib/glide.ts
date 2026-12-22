import { animate } from "motion/react";

/** Rola até o elemento. Recalcula o destino a cada quadro, porque o mês pode estar abrindo. */
export function glide(id: string, place: "start" | "center") {
  const from = window.scrollY;
  const target = () => {
    const el = document.getElementById(id);
    if (!el) return from;
    const r = el.getBoundingClientRect();
    return window.scrollY + r.top - (place === "start" ? 90 : (window.innerHeight - r.height) / 2);
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Dois quadros: dá tempo de o React desenhar o mês que acabou de abrir.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const move = animate(0, 1, {
        duration: still ? 0 : 1.1,
        ease: [0.6, 0, 0.1, 1],
        onUpdate: (t) => window.scrollTo(0, from + (target() - from) * t),
        onComplete: () => stop(),
      });
      const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
      const stop = () => {
        move.stop();
        events.forEach((e) => removeEventListener(e, stop));
      };
      events.forEach((e) => addEventListener(e, stop, { passive: true }));
    }),
  );
}
