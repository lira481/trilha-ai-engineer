type Props = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Check = ({ className = "size-4" }: Props) => <svg {...base} strokeWidth={3} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
export const Close = ({ className = "size-4" }: Props) => <svg {...base} strokeWidth={2.5} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>;
export const Chevron = ({ className = "size-4" }: Props) => <svg {...base} strokeWidth={2.5} className={className}><path d="M6 9l6 6 6-6" /></svg>;
export const Arrow = ({ className = "size-4" }: Props) => <svg {...base} className={className}><path d="M7 17L17 7M9 7h8v8" /></svg>;
export const Sun = ({ className = "size-5" }: Props) => <svg {...base} className={className}><circle cx="12" cy="12" r="4" /><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" /></svg>;
export const Moon = ({ className = "size-5" }: Props) => <svg {...base} className={className}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>;
export const More = ({ className = "size-5" }: Props) => <svg {...base} strokeWidth={3} className={className}><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>;
