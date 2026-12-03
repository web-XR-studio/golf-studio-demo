import Link from "next/link";
import { ArrowLeft, MonitorSmartphone } from "lucide-react";
import { ClientGate } from "@/components/client-gate";
import { MemberShell, DemoPanel } from "@/components/member/shell";
import { Logo } from "@/components/logo";
import { DynamicIsland, Glare, HomeIndicator, PhoneButtons } from "@/components/device/phone";
import { DeviceStatusBar } from "@/components/member/device-status-bar";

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

      {/* スマホ実機の外観（スマホ本体で開いたときは全画面表示） */}
      <div className="relative w-full sm:h-[min(872px,calc(100dvh-48px))] sm:w-[418px] sm:shrink-0">
        <PhoneButtons className="max-sm:hidden" />
        <div className="h-[100dvh] sm:device-metal sm:absolute sm:inset-0 sm:h-auto sm:rounded-[66px] sm:p-[3px]">
          <div className="h-full sm:device-bezel sm:rounded-[63px] sm:p-[11px]">
            <div className="relative flex h-full flex-col overflow-hidden bg-surface [transform:translateZ(0)] sm:rounded-[52px] sm:[--home-indicator:20px]">
              <DeviceStatusBar className="max-sm:hidden" />
              <div className="relative min-h-0 flex-1 overflow-hidden [transform:translateZ(0)]">
                <ClientGate>
                  <MemberShell>{children}</MemberShell>
                </ClientGate>
              </div>
              <DynamicIsland className="max-sm:hidden" />
              <HomeIndicator className="max-sm:hidden" />
              <Glare className="max-sm:hidden" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
