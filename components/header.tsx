"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { downloadCopy, restoreCopy } from "@/lib/progress";
import { toggleTheme } from "@/lib/theme";
import { Moon, Sun } from "./icons";

const pages = [
  { href: "/", label: "Trilha" },
  { href: "/visao-geral", label: "Visão geral" },
  { href: "/areas", label: "Áreas" },
  { href: "/cursos", label: "Cursos" },
];

export function Header() {
  const path = usePathname();
  const file = useRef<HTMLInputElement>(null);
  const action = "h-11 rounded-full px-3 text-[15px] whitespace-nowrap text-muted transition-colors hover:text-ink";
  const Name = path === "/" ? "h1" : "p";
  return (
    <header className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-center gap-x-4 px-3 py-2 sm:px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
      <Name className="flex h-11 w-full items-center justify-center text-[17px] font-semibold tracking-[-0.02em] whitespace-nowrap md:order-2 md:w-auto">
        <Link href="/" className="flex h-full items-center rounded-full px-3">Trilha AI Engineer</Link>
      </Name>
      <nav aria-label="Páginas" className="-mx-1 flex min-w-0 md:order-1 overflow-x-auto [scrollbar-width:none]">
        {pages.map((p) => (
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
      <div className="-mx-1 flex md:order-3 md:justify-self-end">
        <button type="button" className={action} onClick={downloadCopy}>Salvar cópia</button>
        <button type="button" className={action} onClick={() => file.current?.click()}>Restaurar cópia</button>
        <button type="button" className={`${action} grid min-w-11 place-items-center`} onClick={toggleTheme}>
          <span className="when-light"><Moon /><span className="sr-only">Mudar para a versão escura</span></span>
          <span className="when-dark"><Sun /><span className="sr-only">Mudar para a versão clara</span></span>
        </button>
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
