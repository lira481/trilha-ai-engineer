"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { exportData, signIn, signOut, useProgress } from "@/lib/progress";

const pages = [
  { href: "/", label: "Trilha" },
  { href: "/visao-geral", label: "Visão geral" },
  { href: "/areas", label: "Áreas" },
  { href: "/cursos", label: "Cursos" },
  { href: "/investimento", label: "Investimento", owner: true },
  { href: "/perfil", label: "Perfil", owner: true },
];

export function Header() {
  const path = usePathname();
  const { account } = useProgress();
  const action = "h-11 rounded-full px-3 text-[15px] whitespace-nowrap text-muted transition-colors hover:text-ink";
  return (
    <header className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-x-4 px-3 py-2 sm:px-5">
      <nav aria-label="Páginas" className="-mx-1 flex min-w-0 overflow-x-auto [scrollbar-width:none]">
        {pages.filter((p) => !p.owner || account === "owner").map((p) => (
          <Link
            key={p.href}
            href={p.href}
            aria-current={path === p.href ? "page" : undefined}
            className="flex h-11 items-center rounded-full px-3 text-[15px] whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink"
          >
            {p.label}
          </Link>
        ))}
      </nav>
      <div className="flex min-h-11 items-center">
        {account === "none" && <button type="button" className={action} onClick={() => void signIn()}>Entrar</button>}
        {account === "other" && <span className="px-3 text-[15px] text-muted">Esta conta só pode ver.</span>}
        {account === "owner" && <button type="button" className={action} onClick={exportData}>Exportar meus dados</button>}
        {(account === "owner" || account === "other") && <button type="button" className={action} onClick={() => void signOut()}>Sair</button>}
      </div>
    </header>
  );
}
