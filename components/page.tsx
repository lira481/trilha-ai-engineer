import type { ReactNode } from "react";

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="pt-8 pb-8 sm:pt-[clamp(40px,8vh,88px)] sm:pb-12">
      <h1 className="display max-w-[860px] text-display">{title}</h1>
      {intro && <p className="mt-4 text-lead sm:mt-6 leading-relaxed text-muted">{intro}</p>}
      {children}
    </div>
  );
}
