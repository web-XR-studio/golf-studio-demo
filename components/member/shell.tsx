"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { CalendarDays, ClipboardList, House, Lock, User, UserRound } from "lucide-react";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { PERSONAS } from "@/lib/seed";
import { cx } from "@/lib/format";
import { LogoMark } from "../logo";
import { DemoTag, StatusBadge } from "../ui";
import { ResetDemoButton } from "../demo-actions";

const PUBLIC = ["/member/login", "/member/signup"];

const NAV = [
  { href: "/member", label: "ホーム", icon: House },
  { href: "/member/reserve", label: "予約する", icon: CalendarDays },
  { href: "/member/reservations", label: "予約一覧", icon: ClipboardList },
  { href: "/member/mypage", label: "マイページ", icon: User },
];

export function MemberShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { member } = useMe();
  const isPublic = PUBLIC.some((p) => pathname.startsWith(p));
  const studioName = useStore((s) => s.settings.studioName);

  useEffect(() => {
    if (!member && !isPublic) router.replace("/member/login");
  }, [member, isPublic, router]);

  useEffect(() => {
    document.getElementById("member-scroll")?.scrollTo({ top: 0 });
  }, [pathname]);

  if (!member && !isPublic) return null;

  return (
    <div className="flex h-full flex-col">
      <div id="member-scroll" className="relative flex-1 overflow-y-auto overscroll-contain">
        {!isPublic && (
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line-2 bg-white/95 px-4 backdrop-blur">
            <Link href="/member" className="flex items-center gap-2">
              <LogoMark size={28} />
              <span className="font-en text-[13px] font-extrabold tracking-tight text-navy-700">
                {studioName.replace(" 24", "")} <span className="text-sun-500">24</span>
              </span>
              <DemoTag />
            </Link>
            <Link href="/member/mypage" className="flex items-center gap-2 rounded-full bg-mist py-1 pl-1 pr-3">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-navy-700 text-[11px] font-bold text-white">{member?.name.slice(0, 1)}</span>
              <span className="text-xs font-bold text-ink-2">{member?.name.split(" ")[0]}さん</span>
              {member?.status === "locked" && <Lock size={12} className="text-red-600" />}
            </Link>
          </header>
        )}
        <main className={cx(!isPublic && "pb-6")}>{children}</main>
      </div>
      {!isPublic && (
        <nav className="z-30 grid shrink-0 grid-cols-4 border-t border-line-2 bg-white pb-[max(env(safe-area-inset-bottom),var(--home-indicator,0px))]">
          {NAV.map((n) => {
            const active = n.href === "/member" ? pathname === "/member" : pathname.startsWith(n.href);
            const Icon = n.icon;
            return (
              <Link key={n.href} href={n.href} className={cx("relative flex flex-col items-center gap-0.5 pb-2 pt-2.5 text-[10px] font-bold transition", active ? "text-navy-700" : "text-ink-4")}>
                {active && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-sun-400" />}
                <Icon size={22} strokeWidth={active ? 2.4 : 2} />
                {n.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}

const PERSONA_LIST = [
  { id: PERSONAS.main, desc: "レギュラー・通常の会員" },
  { id: PERSONAS.daytime, desc: "デイタイム・平日日中のみ" },
  { id: PERSONAS.locked, desc: "決済エラーで予約ロック中" },
  { id: PERSONAS.premium, desc: "プレミアム・レッスン付き" },
];

export function DemoPanel() {
  const router = useRouter();
  const members = useStore((s) => s.members);
  const currentId = useStore((s) => s.currentMemberId);
  const loginAs = useStore((s) => s.loginAs);
  return (
    <div className="mt-6 rounded-2xl bg-white p-4 shadow-card">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xs font-bold text-ink-2">
          <UserRound size={14} />
          デモ会員を切り替え
        </p>
        <ResetDemoButton compact className="text-ink-3 hover:text-red-600" />
      </div>
      <div className="mt-3 space-y-1.5">
        {PERSONA_LIST.map((p) => {
          const m = members.find((x) => x.id === p.id);
          if (!m) return null;
          const active = currentId === m.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                loginAs(m.id);
                router.push("/member");
              }}
              className={cx(
                "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
                active ? "border-navy-700 bg-navy-50" : "border-line-2 hover:border-navy-200 hover:bg-surface",
              )}
            >
              <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold", active ? "bg-navy-700 text-white" : "bg-mist text-ink-2")}>{m.name.slice(0, 1)}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[13px] font-bold">
                  {m.name}
                  {m.status !== "active" && <StatusBadge status={m.status} className="scale-90" />}
                </span>
                <span className="block text-[11px] text-ink-3">{p.desc}</span>
              </span>
            </button>
          );
        })}
      </div>
      {currentId && (
        <button
          onClick={() => {
            loginAs(null);
            router.push("/member/login");
          }}
          className="mt-3 w-full text-center text-[11px] font-bold text-ink-3 hover:text-navy-700"
        >
          ログアウトしてログイン画面を見る
        </button>
      )}
    </div>
  );
}
