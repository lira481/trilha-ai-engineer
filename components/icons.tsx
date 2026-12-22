type Props = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Check = ({ className = "size-4" }: Props) => <svg {...base} strokeWidth={3} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
export const Close = ({ className = "size-4" }: Props) => <svg {...base} strokeWidth={2.5} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const Chevron = ({ className = "size-4" }: Props) => <svg {...base} strokeWidth={2.5} className={className}><path d="M6 9l6 6 6-6" /></svg>;
export const Arrow = ({ className = "size-4" }: Props) => <svg {...base} className={className}><path d="M7 17L17 7M9 7h8v8" /></svg>;
