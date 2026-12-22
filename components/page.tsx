import type { ReactNode } from "react";

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="pt-[clamp(40px,8vh,88px)] pb-12">
      <h1 className="display max-w-[860px] text-display">{title}</h1>
      {intro && <p className="mt-6 text-lead leading-relaxed text-muted">{intro}</p>}
      {children}
    </div>
  );
}
