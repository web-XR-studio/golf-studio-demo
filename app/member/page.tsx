"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  KeyRound,
  Lock,
  MapPin,
  Megaphone,
  RefreshCw,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import { fmtDate, minToTime, relativeDayLabel, todayStr, fmtDateTime } from "@/lib/date";
import { cx, yen } from "@/lib/format";
import { useMe, useNow } from "@/lib/hooks";
import { daysLabel, isUpcoming, keyState, timeBandLabel, usageOf } from "@/lib/rules";
import { useStore } from "@/lib/store";
import { Badge, buttonClass, Card, Notice } from "@/components/ui";
import { KeyPill, KeySheet } from "@/components/member/key-sheet";
import { LineArt } from "@/components/line-art";
import type { Notice as NoticeItem } from "@/lib/types";
import Image, { type StaticImageData } from "next/image";
import boothBright from "@/assets/photos/booth-bright.webp";
import maintenancePhoto from "@/assets/photos/maintenance.webp";
import nightPhoto from "@/assets/photos/studio-night.webp";
import friendsPhoto from "@/assets/photos/friends-highfive.webp";

const NOTICE_PHOTO: Record<NoticeItem["tag"], StaticImageData> = {
  メンテナンス: maintenancePhoto,
  お知らせ: nightPhoto,
  キャンペーン: friendsPhoto,
};

export default function MemberHome() {
  const { member, plan } = useMe();
  const reservations = useStore((s) => s.reservations);
  const keys = useStore((s) => s.keys);
  const notices = useStore((s) => s.notices);
  const now = useNow();
  const [keyOpen, setKeyOpen] = useState(false);
  const [openNotice, setOpenNotice] = useState<string | null>(null);
  if (!member || !plan) return null;

  const upcoming = reservations
    .filter((r) => r.memberId === member.id && isUpcoming(r, now))
    .sort((a, b) => (a.date + String(a.start).padStart(4, "0")).localeCompare(b.date + String(b.start).padStart(4, "0")));
  const next = upcoming[0];
  const nextKey = next ? (keys.find((k) => k.id === next.keyId) ?? null) : null;
  const usage = usageOf(member.id, plan, reservations, todayStr(), now);
  const firstName = member.name.split(" ")[0];

  return (
    <div className="space-y-4 px-4 pt-4">
      {/* greeting */}
      <div className="flex items-end justify-between pt-1">
        <div>
          <p className="text-xs text-ink-3">{fmtDate(todayStr())}</p>
          <h1 className="mt-0.5 text-xl font-black">こんにちは、{firstName}さん</h1>
        </div>
        <Badge tone="blue">{plan.name}プラン</Badge>
      </div>

      {/* status alerts */}
      {member.status === "locked" && !member.cardReRegistered && (
        <div className="overflow-hidden rounded-2xl border border-red-200 bg-white shadow-card">
          <div className="flex items-center gap-2 bg-red-600 px-4 py-2.5 text-[13px] font-bold text-white">
            <Lock size={16} />
            予約機能が停止されています
          </div>
          <div className="p-4">
            <p className="text-[13px] leading-relaxed text-ink-2">
              月会費のお引き落としができませんでした。お手数ですが、クレジットカード情報を再登録してください。再登録後、店舗にて未払い分の決済が完了すると予約が再開されます。
            </p>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-red-50 px-4 py-3">
              <span className="text-xs font-bold text-red-800">未払い金額</span>
              <span className="font-en text-xl font-extrabold text-red-700">{yen(member.unpaidAmount)}</span>
            </div>
            <Link href="/member/mypage/card" className={buttonClass("danger", "lg", true, "mt-3")}>
              <CreditCard size={18} />
              カード情報を再登録する
            </Link>
          </div>
        </div>
      )}
      {member.status === "locked" && member.cardReRegistered && (
        <Notice tone="warn" icon={<RefreshCw size={18} />} title="カードの再登録を受け付けました">
          店舗で未払い分（{yen(member.unpaidAmount)}）の再決済が完了すると、予約機能が再開されます。しばらくお待ちください。
        </Notice>
      )}
      {member.status === "suspended" && (
        <Notice tone="warn" title="現在休会中です">
          休会期間中は予約できません。復帰のお手続きは店舗までご連絡ください。
        </Notice>
      )}
      {member.status === "withdrawn" && (
        <Notice tone="info" title="退会済みです">
          ご利用ありがとうございました。再入会をご希望の場合は店舗までご連絡ください。
        </Notice>
      )}

      {/* next reservation */}
      {next && nextKey ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line-2 px-4 py-3">
            <p className="flex items-center gap-1.5 text-[13px] font-bold">
              <CalendarDays size={16} className="text-navy-700" />
              次回のご予約
            </p>
            <KeyPill state={keyState(nextKey, now)} />
          </div>
          <div className="px-4 pb-4 pt-3.5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-bold text-navy-700">
                  {relativeDayLabel(next.date) && <span className="mr-1.5 rounded bg-sun-400 px-1.5 py-0.5 text-ink">{relativeDayLabel(next.date)}</span>}
                  {fmtDate(next.date)}
                </p>
                <p className="font-en mt-1.5 text-[30px] font-extrabold leading-none tracking-tight">
                  {minToTime(next.start)}
                  <span className="mx-1 text-lg text-ink-4">–</span>
                  {minToTime(next.end)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-en text-[11px] font-bold text-ink-3">BOOTH</p>
                <p className="font-en text-3xl font-extrabold leading-none text-navy-700">{next.booth}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-1.5">
              <Badge tone={next.type === "lesson" ? "sun" : "blue"}>{next.type === "lesson" ? "レッスン" : "フリー練習"}</Badge>
              {upcoming.length > 1 && <Badge tone="outline">ほか{upcoming.length - 1}件の予約</Badge>}
            </div>
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
              <button onClick={() => setKeyOpen(true)} className={buttonClass("primary", "lg", true)}>
                <KeyRound size={18} />
                入室キーを表示
              </button>
              <Link href="/member/reservations" className={buttonClass("outline", "lg")}>
                変更
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="relative overflow-hidden p-5">
          <div className="relative">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold">現在、予約はありません</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-3">空いている打席を選んで、すぐに予約できます。予約が確定すると入室キーが自動で発行されます。</p>
              </div>
              <LineArt name="phoneKey" size={58} className="mt-0.5 text-navy-800" />
            </div>
            <Link href="/member/reserve" className={buttonClass(member.status === "active" ? "primary" : "outline", "lg", true, "mt-4")}>
              <CalendarPlus size={18} />
              打席を予約する
            </Link>
          </div>
        </Card>
      )}

      {/* quick actions */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { href: "/member/reserve", icon: CalendarPlus, label: "予約する" },
          { href: "/member/reservations", icon: ClipboardList, label: "予約一覧" },
          { href: "/member/mypage/plan", icon: SlidersHorizontal, label: "プラン変更" },
          { href: "/member/mypage/card", icon: CreditCard, label: "お支払い" },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="flex flex-col items-center gap-1.5 rounded-xl bg-white py-3 text-[11px] font-bold text-ink-2 shadow-card transition active:scale-95">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-50 text-navy-700">
              <a.icon size={19} />
            </span>
            {a.label}
          </Link>
        ))}
      </div>

      {/* plan usage */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-bold">ご利用状況</p>
          <span className="text-[11px] text-ink-3">
            {daysLabel(plan.days)}・{timeBandLabel(plan)}
          </span>
        </div>
        <div className={cx("mt-3 grid gap-2", plan.lessonPerMonth > 0 ? "grid-cols-3" : "grid-cols-2")}>
          <UsageMeter label="同時予約" used={usage.concurrent} max={plan.maxConcurrent} unit="枠" />
          <UsageMeter label="本日の利用" used={usage.sameDay} max={plan.maxPerDay} unit="回" />
          {plan.lessonPerMonth > 0 && <UsageMeter label="今月のレッスン" used={usage.lessons} max={plan.lessonPerMonth} unit="回" />}
        </div>
      </Card>

      {/* notices */}
      <Card>
        <div className="flex items-center gap-1.5 border-b border-line-2 px-4 py-3 text-[13px] font-bold">
          <Megaphone size={16} className="text-navy-700" />
          お知らせ
        </div>
        <ul className="divide-y divide-line-2">
          {notices.map((n) => (
            <li key={n.id}>
              <button onClick={() => setOpenNotice(openNotice === n.id ? null : n.id)} className="flex w-full items-start gap-3 px-4 py-3 text-left">
                <Image src={NOTICE_PHOTO[n.tag]} alt="" sizes="64px" placeholder="blur" className="aspect-square w-16 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    {n.tag === "メンテナンス" ? (
                      <Badge tone="amber" icon={<Wrench size={10} />}>
                        {n.tag}
                      </Badge>
                    ) : n.tag === "キャンペーン" ? (
                      <Badge tone="sun">{n.tag}</Badge>
                    ) : (
                      <Badge tone="blue">{n.tag}</Badge>
                    )}
                    <span className="text-[11px] text-ink-3">{fmtDate(n.date)}</span>
                  </span>
                  <span className="mt-1 block text-[13px] font-bold leading-snug">{n.title}</span>
                  {openNotice === n.id && <span className="mt-2 block animate-fade-in text-xs leading-relaxed text-ink-2">{n.body}</span>}
                </span>
                <ChevronRight size={16} className={cx("mt-1 shrink-0 text-ink-4 transition", openNotice === n.id && "rotate-90")} />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {/* studio info */}
      <Card className="overflow-hidden">
        <div className="relative aspect-[2/1]">
          <Image src={boothBright} alt="明るい店内の打席。スクリーンとゴルフマット" fill sizes="(min-width: 640px) 360px, 100vw" placeholder="blur" className="object-cover object-[50%_64%]" />
          <span className="absolute bottom-2.5 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-navy-700 shadow-sm backdrop-blur">全4打席・24時間営業</span>
        </div>
        <div className="p-4">
          <p className="text-[13px] font-bold">店舗情報</p>
          <div className="mt-3 space-y-2 text-xs text-ink-2">
            <p className="flex items-center gap-2">
              <Clock size={14} className="text-ink-4" />
              24時間営業（無人運営）・全4打席
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={14} className="text-ink-4" />
              愛知県〇〇市〇〇町1-2-3 〇〇ビル2F（デモ表記）
            </p>
            <p className="flex items-center gap-2">
              <KeyRound size={14} className="text-ink-4" />
              入室はAkerunの入室キーをご利用ください
            </p>
          </div>
        </div>
      </Card>

      <p className="pb-2 text-center text-[10px] text-ink-4">最終更新 {fmtDateTime(now.toISOString())}</p>

      <KeySheet reservation={next ?? null} akKey={nextKey} open={keyOpen} onClose={() => setKeyOpen(false)} />
    </div>
  );
}

function UsageMeter({ label, used, max, unit }: { label: string; used: number; max: number; unit: string }) {
  const pct = Math.min(100, (used / Math.max(1, max)) * 100);
  const full = used >= max;
  return (
    <div className="rounded-xl bg-surface p-3">
      <p className="text-[10px] font-bold text-ink-3">{label}</p>
      <p className="mt-1 text-ink">
        <span className="font-en text-xl font-extrabold">{used}</span>
        <span className="text-xs text-ink-3">
          {" "}
          / {max}
          {unit}
        </span>
      </p>
      <div className="mt-2 h-1.5 rounded-full bg-navy-100">
        <div className={cx("h-1.5 rounded-full transition-all", full ? "bg-sun-500" : "bg-navy-700")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
