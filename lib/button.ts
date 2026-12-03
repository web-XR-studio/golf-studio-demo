import { cx } from "./format";

/** ボタンの見た目（サーバー／クライアント両方から利用できるよう分離） */
export type BtnVariant = "primary" | "accent" | "outline" | "ghost" | "danger" | "line" | "soft";
export type BtnSize = "sm" | "md" | "lg";

const btnBase =
  "inline-flex items-center justify-center gap-2 font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-500 whitespace-nowrap";

const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-navy-700 text-white hover:bg-navy-800 shadow-sm",
  accent: "bg-sun-400 text-ink hover:bg-sun-300 shadow-sm",
  outline: "border border-line bg-white text-ink hover:border-navy-300 hover:bg-navy-50",
  ghost: "text-ink-2 hover:bg-mist",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
  line: "bg-[#06C755] text-white hover:brightness-95 shadow-sm",
  soft: "bg-navy-50 text-navy-700 hover:bg-navy-100",
};

const btnSizes: Record<BtnSize, string> = {
  sm: "h-8 px-3 text-xs rounded-md",
  md: "h-10 px-4 text-sm rounded-lg",
  lg: "h-13 px-6 text-[15px] rounded-xl",
};

export function buttonClass(variant: BtnVariant = "primary", size: BtnSize = "md", full = false, extra?: string) {
  return cx(btnBase, btnVariants[variant], btnSizes[size], full && "w-full", extra);
}
