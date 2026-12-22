const KEY = "trilha-tema";

/** Roda no <head>, antes de a página aparecer, para não piscar na cor errada. */
export const themeScript = `try{const t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

/** Troca o tema e lembra a escolha. Antes do primeiro clique, vale o tema do sistema. */
export function toggleTheme() {
  const root = document.documentElement;
  const current = root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  const apply = () => {
    root.dataset.theme = next;
  };
  if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply);
  else apply();
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Sem armazenamento, a escolha vale só até recarregar.
  }
}
