"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  DoorOpen,
  ExternalLink,
  FileUp,
  LayoutDashboard,
  ListChecks,
  Menu,
  Receipt,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { fmtDateLong, todayStr } from "@/lib/date";
import { cx } from "@/lib/format";
import { useStore } from "@/lib/store";
import { LogoMark } from "../logo";
import { DemoTag } from "../ui";
import { ResetDemoButton } from "../demo-actions";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const requests = useStore((s) => s.requests);
  const members = useStore((s) => s.members);
  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const lockedCount = members.filter((m) => m.status === "locked").length;

  // ページ遷移時にドロワーを閉じる（レンダー中に前回のパスと比較）
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  const groups: { label: string; items: { href: string; label: string; icon: typeof Users; badge?: number; tone?: "red" | "sun" }[] }[] = [
    {
      label: "日々の運営",
      items: [
        { href: "/admin", label: "ダッシュボード", icon: LayoutDashboard },
        { href: "/admin/schedule", label: "予約カレンダー・枠管理", icon: CalendarDays },
        { href: "/admin/reservations", label: "予約一覧", icon: ClipboardList },
      ],
    },
    {
      label: "会員・決済",
      items: [
        { href: "/admin/members", label: "会員管理", icon: Users, badge: lockedCount, tone: "red" },
        { href: "/admin/requests", label: "申請・承認", icon: ListChecks, badge: pendingCount, tone: "sun" },
        { href: "/admin/payments", label: "決済・売上", icon: Receipt },
      ],
    },
    {
      label: "設定・連携",
      items: [
        { href: "/admin/plans", label: "プラン・予約ルール", icon: SlidersHorizontal },
        { href: "/admin/akerun", label: "入退室連携（Akerun）", icon: DoorOpen },
        { href: "/admin/import", label: "データ移行（CSV）", icon: FileUp },
      ],
    },
  ];

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <LogoMark size={30} className="ring-1 ring-white/20" />
        <div className="leading-none">
          <p className="font-en text-[13px] font-extrabold tracking-tight text-white">
            GOLF STUDIO <span className="text-sun-400">24</span>
          </p>
          <p className="mt-1 text-[10px] font-bold text-white/50">店舗管理画面</p>
        </div>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="px-3 pb-1.5 text-[10px] font-bold tracking-wider text-white/40">{g.label}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const active = it.href === "/admin" ? pathname === "/admin" : pathname.startsWith(it.href);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      className={cx(
                        "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-bold transition",
                        active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      {active && <span className="absolute -left-3 top-2 h-[calc(100%-16px)] w-1 rounded-r bg-sun-400" />}
                      <it.icon size={18} className={active ? "text-sun-400" : ""} />
                      <span className="flex-1">{it.label}</span>
                      {!!it.badge && (
                        <span className={cx("min-w-5 rounded-full px-1.5 text-center text-[10px] leading-5", it.tone === "red" ? "bg-red-500 text-white" : "bg-sun-400 text-ink")}>{it.badge}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t border-white/10 p-4">
        <Link href="/member" target="_blank" className="flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white">
          <ExternalLink size={14} />
          会員アプリを別タブで開く
        </Link>
        <Link href="/" className="flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white">
          <ArrowLeft size={14} />
          デモトップへ戻る
        </Link>
        <ResetDemoButton className="text-white/50 hover:text-sun-300" />
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] bg-navy-900 lg:block">{nav}</aside>
      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[264px] animate-fade-in bg-navy-900">{nav}</aside>
          <button onClick={() => setOpen(false)} className="absolute left-[276px] top-4 grid h-9 w-9 place-items-center rounded-full bg-white" aria-label="閉じる">
            <X size={18} />
          </button>
        </div>
      )}
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-mist lg:hidden" aria-label="メニュー">
              <Menu size={20} />
            </button>
            <span className="hidden text-xs font-bold text-ink-3 sm:inline">{fmtDateLong(todayStr())}</span>
            <DemoTag />
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 md:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              決済・Akerun 連携中（デモ）
            </span>
            <span className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-700 text-xs font-bold text-white">店</span>
              <span className="hidden text-xs leading-tight sm:block">
                <span className="block font-bold">店舗管理者</span>
                <span className="text-ink-3">オーナー権限</span>
              </span>
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, desc, actions }: { title: string; desc?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[22px] font-black tracking-tight">{title}</h1>
        {desc && <p className="mt-1 text-[13px] text-ink-3">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
