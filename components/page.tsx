"use client";

import type { ReactNode } from "react";
import { signIn, useProgress, type Secret } from "@/lib/progress";

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div data-month="0" className="aura pt-[clamp(40px,8vh,88px)] pb-12">
      <h1 className="display max-w-[860px] text-[clamp(36px,6vw,64px)]">{title}</h1>
      {intro && <p className="mt-6 max-w-[720px] text-[19px] leading-relaxed text-muted">{intro}</p>}
      {children}
    </div>
  );
}

/** Texto do próprio painel, gravado por nós em private_content. Ninguém escreve nessa tabela pelo site. */
export const Html = ({ html }: { html: string }) => <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;

export function PrivatePage({ name, title }: { name: "investment" | "profile"; title: string }) {
  const { account, secret } = useProgress();
  if (account === "checking") return <main className="min-h-[70vh]" />;
  return (
    <main className="mx-auto max-w-[1000px] px-4 pb-32 sm:px-6">
      {account === "owner" && secret ? (
        <div data-month="0" className="aura pt-[clamp(40px,8vh,88px)]"><Html html={(secret as Secret)[name].html} /></div>
      ) : (
        <PageTitle title={title} intro="Esta página é privada.">
          {account === "none" && (
            <button type="button" onClick={() => void signIn()} className="mt-8 h-12 rounded-full bg-accent px-7 text-[17px] font-semibold text-on">Entrar com o GitHub</button>
          )}
        </PageTitle>
      )}
    </main>
  );
}

export function OwnerAnswers() {
  const { secret } = useProgress();
  return secret && <div className="mt-20"><Html html={secret.answers.html} /></div>;
}
