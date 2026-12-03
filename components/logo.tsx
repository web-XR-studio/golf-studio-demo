import { cx } from "@/lib/format";

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#012677" />
      <path d="M15 30V9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M16 9.5 28 14l-12 4.5Z" fill="#FDD247" />
      <ellipse cx="20" cy="30.5" rx="9" ry="2.2" fill="#fff" opacity=".25" />
      <circle cx="26" cy="27.5" r="3" fill="#fff" />
    </svg>
  );
}

export function Logo({ className, light = false, sub }: { className?: string; light?: boolean; sub?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={32} />
      <span className="leading-none">
        <span className={cx("font-en block text-[15px] font-extrabold tracking-tight", light ? "text-white" : "text-navy-700")}>
          GOLF STUDIO <span className="text-sun-500">24</span>
        </span>
        {sub && <span className={cx("mt-1 block text-[10px] font-bold tracking-wider", light ? "text-white/60" : "text-ink-3")}>{sub}</span>}
      </span>
    </span>
  );
}
