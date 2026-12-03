"use client";

import { useEffect, useLayoutEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Ban, CircleCheck, CircleExclamationPoint, CirclePause, CreditCard, Info, Lock, LogOut, RefreshCw, X } from "lucide-react";
import { cx } from "@/lib/format";
import { buttonClass, type BtnSize, type BtnVariant } from "@/lib/button";
import { useToast } from "@/lib/store";
import type { Member, MemberStatus } from "@/lib/types";
import { LineArt, type LineArtName } from "./line-art";

/* ---------------- Button ---------------- */
export { buttonClass };

export function Button({
  variant = "primary",
  size = "md",
  full,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: BtnSize; full?: boolean }) {
  return (
    <button className={buttonClass(variant, size, !!full, className)} {...rest}>
      {children}
    </button>
  );
}

/* ---------------- Card ---------------- */
export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("rounded-xl bg-white shadow-card", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, sub, action, icon }: { title: ReactNode; sub?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line-2 px-5 py-4">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy-50 text-navy-700">{icon}</span>}
        <div className="min-w-0">
          <h3 className="text-[15px] font-bold text-ink">{title}</h3>
          {sub && <p className="mt-0.5 text-xs text-ink-3">{sub}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ---------------- Badge ---------------- */
type Tone = "navy" | "sun" | "gray" | "green" | "red" | "amber" | "blue" | "outline";
const toneCls: Record<Tone, string> = {
  navy: "bg-navy-700 text-white",
  sun: "bg-sun-100 text-sun-700",
  gray: "bg-mist text-ink-2",
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15",
  red: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15",
  amber: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20",
  blue: "bg-navy-50 text-navy-700 ring-1 ring-inset ring-navy-600/10",
  outline: "bg-white text-ink-2 ring-1 ring-inset ring-line",
};

export function Badge({ tone = "gray", children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold leading-5", toneCls[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

const STATUS_META: Record<MemberStatus, { label: string; tone: Tone; icon: ReactNode }> = {
  active: { label: "有効", tone: "green", icon: <CircleCheck size={12} strokeWidth={2.5} /> },
  suspended: { label: "休会中", tone: "amber", icon: <CirclePause size={12} strokeWidth={2.5} /> },
  withdrawn: { label: "退会", tone: "gray", icon: <LogOut size={12} strokeWidth={2.5} /> },
  locked: { label: "未払いロック中", tone: "red", icon: <Lock size={12} strokeWidth={2.5} /> },
};

export function StatusBadge({ status, className }: { status: MemberStatus; className?: string }) {
  const m = STATUS_META[status];
  return (
    <Badge tone={m.tone} icon={m.icon} className={className}>
      {m.label}
    </Badge>
  );
}

export function PayBadge({ member }: { member: Member }) {
  if (member.status === "withdrawn") return <Badge tone="gray" icon={<Ban size={12} />}>停止</Badge>;
  if (member.unpaidAmount > 0 && member.cardReRegistered)
    return (
      <Badge tone="amber" icon={<RefreshCw size={12} strokeWidth={2.5} />}>
        再決済待ち
      </Badge>
    );
  if (member.unpaidAmount > 0)
    return (
      <Badge tone="red" icon={<CircleExclamationPoint size={12} strokeWidth={2.5} />}>
        決済エラー
      </Badge>
    );
  if (!member.card.valid)
    return (
      <Badge tone="amber" icon={<CreditCard size={12} strokeWidth={2.5} />}>
        カード未登録
      </Badge>
    );
  return (
    <Badge tone="green" icon={<CircleCheck size={12} strokeWidth={2.5} />}>
      正常
    </Badge>
  );
}

/* ---------------- Form ---------------- */
export function Field({ label, hint, required, children, className, error }: { label: string; hint?: ReactNode; required?: boolean; children: ReactNode; className?: string; error?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink-2">
        {label}
        {required && <span className="rounded bg-red-50 px-1 text-[10px] text-red-600">必須</span>}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : hint ? <span className="mt-1 block text-[11px] text-ink-3">{hint}</span> : null}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-4 outline-none transition focus:border-navy-500 focus:ring-3 focus:ring-navy-100 disabled:bg-mist";

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(inputCls, "h-11", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(inputCls, "h-11 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23767676%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_12px_center] bg-no-repeat pr-9", className)} {...rest}>
      {children}
    </select>
  );
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(inputCls, "min-h-24 py-2.5", className)} {...rest} />;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-navy-700" : "bg-ink-4/50")}
    >
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

/* ---------------- Segmented tabs ---------------- */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  size = "md",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; count?: number }[];
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className={cx("inline-flex rounded-lg bg-mist p-1", className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            "flex flex-1 items-center justify-center gap-1.5 rounded-md font-bold transition whitespace-nowrap",
            size === "sm" ? "h-7 px-2.5 text-xs" : "h-9 px-3.5 text-[13px]",
            value === o.value ? "bg-white text-navy-700 shadow-sm" : "text-ink-3 hover:text-ink",
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span className={cx("rounded-full px-1.5 text-[10px] leading-4", value === o.value ? "bg-navy-700 text-white" : "bg-white text-ink-3")}>{o.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Modal / Sheet ---------------- */
function useBodyLock(open: boolean) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
}

/** Activity で画面が隠れたときにモーダルを閉じる */
export function useCloseOnHide(close: () => void) {
  const ref = useRef(close);
  useLayoutEffect(() => {
    ref.current = close;
  });
  useLayoutEffect(() => () => ref.current(), []);
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  useBodyLock(open);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 animate-fade-in bg-navy-900/45 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={cx(
          "relative flex max-h-[92vh] w-full animate-slide-up flex-col overflow-hidden rounded-t-2xl bg-white shadow-pop sm:animate-pop sm:rounded-2xl",
          size === "sm" ? "sm:max-w-sm" : size === "lg" ? "sm:max-w-3xl" : "sm:max-w-lg",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line-2 px-5 py-4">
          <h2 className="text-base font-bold">{title}</h2>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-ink-3 hover:bg-mist" aria-label="閉じる">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line-2 bg-surface/60 px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}

/** スマホ枠内のボトムシート */
export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  useBodyLock(open);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 animate-fade-in bg-navy-900/45" onClick={onClose} />
      <div className="relative flex max-h-[88%] w-full max-w-[440px] animate-slide-up flex-col rounded-t-3xl bg-white shadow-pop">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line" />
        {title && (
          <div className="flex items-center justify-between px-5 pb-2 pt-3">
            <h2 className="text-base font-bold">{title}</h2>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full text-ink-3 hover:bg-mist" aria-label="閉じる">
              <X size={18} />
            </button>
          </div>
        )}
        <div className={cx("overflow-y-auto px-5", footer ? "pb-4" : "pb-[max(16px,env(safe-area-inset-bottom),var(--home-indicator,0px))]")}>{children}</div>
        {footer && <div className="border-t border-line-2 px-5 pb-[max(16px,env(safe-area-inset-bottom),var(--home-indicator,0px))] pt-3">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------------- Misc ---------------- */
export function EmptyState({ icon, art, title, desc, action }: { icon?: ReactNode; art?: LineArtName; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {art ? <LineArt name={art} size={84} className="mb-4 text-navy-800" /> : <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-mist text-ink-3">{icon}</div>}
      <p className="text-sm font-bold text-ink-2">{title}</p>
      {desc && <p className="mt-1 text-xs leading-relaxed text-ink-3">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Notice({ tone = "info", title, children, icon, action }: { tone?: "info" | "warn" | "error" | "success"; title?: ReactNode; children?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  const map = {
    info: "bg-navy-50 text-navy-800 border-navy-100",
    warn: "bg-amber-50 text-amber-900 border-amber-200",
    error: "bg-red-50 text-red-800 border-red-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };
  return (
    <div className={cx("flex gap-3 rounded-xl border px-4 py-3", map[tone])}>
      <span className="mt-0.5 shrink-0">{icon ?? <Info size={18} />}</span>
      <div className="min-w-0 flex-1 text-[13px] leading-relaxed">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={cx(!!title && "mt-0.5", "opacity-90")}>{children}</div>}
        {action && <div className="mt-2.5">{action}</div>}
      </div>
    </div>
  );
}

export function Toaster() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cx(
            "pointer-events-auto flex w-full max-w-sm animate-pop items-start gap-3 rounded-xl bg-ink px-4 py-3 text-white shadow-pop",
          )}
          role="status"
        >
          <span className={cx("mt-0.5", t.tone === "success" ? "text-emerald-400" : t.tone === "error" ? "text-red-400" : "text-sun-400")}>
            {t.tone === "success" ? <CircleCheck size={18} /> : t.tone === "error" ? <CircleExclamationPoint size={18} /> : <Info size={18} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold">{t.title}</p>
            {t.desc && <p className="mt-0.5 text-xs leading-relaxed text-white/70">{t.desc}</p>}
          </div>
          <button onClick={() => dismiss(t.id)} className="text-white/50 hover:text-white" aria-label="閉じる">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function KeyValue({ items, className }: { items: { k: ReactNode; v: ReactNode }[]; className?: string }) {
  return (
    <dl className={cx("divide-y divide-line-2", className)}>
      {items.map((it, i) => (
        <div key={i} className="flex items-start justify-between gap-4 py-2.5 text-sm">
          <dt className="shrink-0 text-ink-3">{it.k}</dt>
          <dd className="min-w-0 text-right font-medium text-ink">{it.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DemoTag({ className }: { className?: string }) {
  return <span className={cx("rounded bg-sun-400 px-1.5 py-px text-[10px] font-black tracking-wider text-ink", className)}>DEMO</span>;
}
