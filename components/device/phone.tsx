import type { ReactNode } from "react";
import { cx } from "@/lib/format";
import { LiveClock } from "./live-clock";

/*
 * 実機（6.1インチ級）に近い寸法のスマホ外観。
 * 画面 390×844pt ＋ ベゼル 11px ＋ メタルフレーム 3px。角丸は外側から 66 / 63 / 52px で同心円になるようにしています。
 * 色や陰影は globals.css の device-* ユーティリティ。
 */
export const SCREEN_W = 390;
export const SCREEN_H = 844;
export const PHONE_W = SCREEN_W + (11 + 3) * 2; // 418
export const PHONE_H = SCREEN_H + (11 + 3) * 2; // 872

export type ScreenTone = "dark" | "light";

/** 側面ボタン（アクションボタン・音量・サイドボタン）。フレームの外側に少しはみ出します */
export function PhoneButtons({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cx("pointer-events-none absolute inset-0", className)}>
      {[
        { top: 120, h: 32 },
        { top: 182, h: 62 },
        { top: 258, h: 62 },
      ].map((b) => (
        <span key={b.top} className="device-btn-l absolute -left-[3px] w-[6px] rounded-l-[3px]" style={{ top: b.top, height: b.h }} />
      ))}
      <span className="device-btn-r absolute -right-[3px] w-[6px] rounded-r-[3px]" style={{ top: 214, height: 102 }} />
    </div>
  );
}

/** ダイナミックアイランド（前面カメラ部分） */
export function DynamicIsland({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cx("pointer-events-none absolute left-1/2 top-[11px] z-[70] h-[35px] w-[124px] -translate-x-1/2 rounded-full bg-black", className)}>
      <span className="absolute right-[13px] top-1/2 h-[11px] w-[11px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_36%_34%,#4a5878_0%,#151b2b_45%,#05070c_75%)] shadow-[0_0_0_1px_rgba(255,255,255,0.04)]" />
    </div>
  );
}

/** ホームバー */
export function HomeIndicator({ tone = "dark", className }: { tone?: ScreenTone; className?: string }) {
  return <div aria-hidden className={cx("pointer-events-none absolute bottom-[8px] left-1/2 z-[70] h-[5px] w-[136px] -translate-x-1/2 rounded-full", tone === "light" ? "bg-white/85" : "bg-black/85", className)} />;
}

/** 画面ガラスの映り込み */
export function Glare({ className }: { className?: string }) {
  return <div aria-hidden className={cx("device-glare pointer-events-none absolute inset-0 z-[71]", className)} />;
}

/** ステータスバー（時刻・電波・Wi-Fi・バッテリー） */
export function StatusBar({ tone = "dark", className }: { tone?: ScreenTone; className?: string }) {
  return (
    <div aria-hidden className={cx("font-en relative z-[65] flex h-[54px] shrink-0 select-none items-center justify-between text-[16.5px] font-semibold", tone === "light" ? "text-white" : "text-[#0b0b0d]", className)}>
      <span className="tabular flex w-[133px] justify-center pl-[6px] pt-[2px] tracking-[-0.02em]">
        <LiveClock />
      </span>
      <span className="flex w-[133px] items-center justify-center gap-[6px] pr-[4px] pt-[1px]">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="7.6" width="3.2" height="4.4" rx="1" />
          <rect x="4.9" y="5.2" width="3.2" height="6.8" rx="1" />
          <rect x="9.8" y="2.6" width="3.2" height="9.4" rx="1" />
          <rect x="14.7" y="0" width="3.2" height="12" rx="1" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
          <path d="M8 11.8 5.5 9.3a3.5 3.5 0 0 1 5 0L8 11.8Z" />
          <path d="M3.8 7.6 2.4 6.2a7.9 7.9 0 0 1 11.2 0l-1.4 1.4a5.9 5.9 0 0 0-8.4 0Z" />
          <path d="M1.4 5.1 0 3.7a11.3 11.3 0 0 1 16 0l-1.4 1.4a9.3 9.3 0 0 0-13.2 0Z" />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2" width="17" height="9" rx="2.3" fill="currentColor" />
          <path d="M25 4.4v4.2c.8-.3 1.4-1.1 1.4-2.1S25.8 4.7 25 4.4Z" fill="currentColor" fillOpacity="0.45" />
        </svg>
      </span>
    </div>
  );
}

/** 固定サイズのスマホ（トップページの画像などに使用）。表示サイズは親で scale して調整します */
export function PhoneFrame({ children, homeTone = "dark", className }: { children: ReactNode; homeTone?: ScreenTone; className?: string }) {
  return (
    <div className={cx("relative", className)} style={{ width: PHONE_W, height: PHONE_H }}>
      <PhoneButtons />
      <div className="device-metal absolute inset-0 rounded-[66px] p-[3px]">
        <div className="device-bezel h-full w-full rounded-[63px] p-[11px]">
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[52px] bg-white [transform:translateZ(0)]">
            {children}
            <DynamicIsland />
            <HomeIndicator tone={homeTone} />
            <Glare />
          </div>
        </div>
      </div>
    </div>
  );
}
