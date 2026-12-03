import Link from "next/link";
import { ArrowLeft, MonitorSmartphone } from "lucide-react";
import { ClientGate } from "@/components/client-gate";
import { MemberShell, DemoPanel } from "@/components/member/shell";
import { Logo } from "@/components/logo";

export const metadata = { title: "会員アプリ" };

export default function MemberLayout({ children }: LayoutProps<"/member">) {
  return (
    <div className="min-h-[100dvh] bg-[#e6eaf0] sm:flex sm:items-center sm:justify-center sm:gap-12 sm:px-6 sm:py-6">
      {/* desktop side panel */}
      <aside className="hidden w-[300px] shrink-0 lg:block">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-3 hover:text-navy-700">
          <ArrowLeft size={14} />
          デモトップへ戻る
        </Link>
        <div className="mt-5">
          <Logo sub="会員アプリ（スマホWeb）" />
        </div>
        <p className="mt-5 text-[13px] leading-relaxed text-ink-2">
          会員様がスマートフォンのブラウザ（LINEのリッチメニューからも起動可能）で利用する画面です。PCでは実際のスマホ表示サイズで確認できます。
        </p>
        <ClientGate fallback={null} toaster={false}>
          <DemoPanel />
        </ClientGate>
        <Link
          href="/admin"
          target="_blank"
          className="mt-4 flex items-center gap-3 rounded-xl bg-white p-3.5 text-[13px] font-bold text-navy-700 shadow-card transition hover:bg-navy-50"
        >
          <MonitorSmartphone size={18} />
          店舗管理画面を別タブで開く
        </Link>
      </aside>

      {/* phone frame */}
      <div className="relative mx-auto h-[100dvh] w-full max-w-[440px] overflow-hidden bg-surface [transform:translateZ(0)] sm:mx-0 sm:h-[min(880px,calc(100dvh-48px))] sm:rounded-[36px] sm:shadow-pop sm:ring-[10px] sm:ring-ink">
        <ClientGate>
          <MemberShell>{children}</MemberShell>
        </ClientGate>
      </div>
    </div>
  );
}
