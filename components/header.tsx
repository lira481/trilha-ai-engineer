"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { downloadCopy, restoreCopy } from "@/lib/progress";
import { toggleTheme } from "@/lib/theme";
import { Moon, More, Sun } from "./icons";

const pages = [
  { href: "/", label: "Trilha" },
  { href: "/visao-geral", label: "Visão geral" },
  { href: "/areas", label: "Áreas" },
  { href: "/cursos", label: "Cursos" },
];

export function Header() {
  const path = usePathname();
  const file = useRef<HTMLInputElement>(null);
  const action = "h-11 rounded-full px-3 text-note whitespace-nowrap text-muted transition-colors hover:text-ink";
  const copies: [string, () => void][] = [["Salvar cópia", downloadCopy], ["Restaurar cópia", () => file.current?.click()]];
  const Name = path === "/" ? "h1" : "p";
  return (
    <header className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-4 px-2 pt-1 pb-2 wide:grid wide:grid-cols-[1fr_auto_1fr] wide:px-5 wide:pt-2">
      <Name className="flex h-11 flex-1 items-center text-lead font-semibold tracking-[-0.02em] whitespace-nowrap wide:order-2 wide:text-body">
        <Link href="/" className="flex h-full items-center rounded-full px-3">Trilha AI Engineer</Link>
      </Name>
      <nav aria-label="Páginas" className="order-3 flex w-full justify-between wide:order-1 wide:-mx-1 wide:justify-start">
        {pages.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            aria-current={path === p.href ? "page" : undefined}
            className="flex h-11 items-center rounded-full px-3 text-note whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink"
          >
            {p.label}
          </Link>
        ))}
      </nav>
      <div className="order-2 flex wide:order-3 wide:-mx-1 wide:justify-self-end">
        {copies.map(([label, run]) => <button key={label} type="button" className={`${action} max-wide:hidden`} onClick={run}>{label}</button>)}
        <button type="button" className={`${action} grid min-w-11 place-items-center`} onClick={toggleTheme}>
          <span className="when-light"><Moon /><span className="sr-only">Mudar para a versão escura</span></span>
          <span className="when-dark"><Sun /><span className="sr-only">Mudar para a versão clara</span></span>
        </button>
        <button type="button" popoverTarget="copias" className={`${action} grid min-w-11 place-items-center wide:hidden`}>
          <More /><span className="sr-only">Salvar ou restaurar o progresso</span>
        </button>
        <div id="copias" popover="auto" className="menu glass wide:hidden">
          {copies.map(([label, run]) => (
            <button
              key={label}
              type="button"
              className="block h-12 w-full rounded-xl px-4 text-left text-body text-ink"
              onClick={(e) => {
                run();
                e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            e.target.value = "";
            if (chosen) void restoreCopy(chosen);
          }}
        />
      </div>
    </header>
  );
}
