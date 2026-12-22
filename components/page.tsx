import type { ReactNode } from "react";

export function PageTitle({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div data-month="0" className="aura pt-[clamp(40px,8vh,88px)] pb-12">
      <h1 className="display max-w-[860px] text-[clamp(36px,6vw,64px)]">{title}</h1>
      {intro && <p className="mt-6 max-w-[720px] text-[19px] leading-relaxed text-muted">{intro}</p>}
      {children}
    </div>
  );
}
