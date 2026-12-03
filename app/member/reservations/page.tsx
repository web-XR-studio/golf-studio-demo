"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarPlus, CalendarX, ClipboardList, KeyRound, RefreshCw } from "lucide-react";
import { fmtDate, minToTime, relativeDayLabel } from "@/lib/date";
import { cx } from "@/lib/format";
import { useMe, useNow } from "@/lib/hooks";
import { canCancel, isFutureRes, keyState } from "@/lib/rules";
import { useStore, toast } from "@/lib/store";
import type { Reservation } from "@/lib/types";
import { Badge, Button, buttonClass, EmptyState, Segmented, Sheet, useCloseOnHide } from "@/components/ui";
import { KeyPill, KeySheet } from "@/components/member/key-sheet";

export default function ReservationsPage() {
  const { member } = useMe();
  const reservations = useStore((s) => s.reservations);
  const keys = useStore((s) => s.keys);
  const slots = useStore((s) => s.slots);
  const settings = useStore((s) => s.settings);
  const cancelReservation = useStore((s) => s.cancelReservation);
  const now = useNow();
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [keyTarget, setKeyTarget] = useState<Reservation | null>(null);
  useCloseOnHide(() => {
    setCancelTarget(null);
    setKeyTarget(null);
  });
  if (!member) return null;

  const mine = reservations.filter((r) => r.memberId === member.id);
  const sortKey = (r: Reservation) => r.date + String(r.start).padStart(4, "0");
  const upcoming = mine.filter((r) => r.status === "confirmed" && isFutureRes(r, now)).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const history = mine.filter((r) => r.status === "cancelled" || !isFutureRes(r, now)).sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
  const list = tab === "upcoming" ? upcoming : history;

  return (
    <div className="px-4 pt-4">
      <h1 className="text-lg font-black">予約一覧</h1>
      <Segmented
        className="mt-3 w-full"
        value={tab}
        onChange={setTab}
        options={[
          { value: "upcoming", label: "今後の予約", count: upcoming.length },
          { value: "history", label: "利用履歴" },
        ]}
      />

      <div className="mt-4 space-y-3">
        {list.length === 0 ? (
          <div className="rounded-2xl bg-white shadow-card">
            <EmptyState
              icon={<ClipboardList size={22} />}
              title={tab === "upcoming" ? "今後の予約はありません" : "利用履歴はまだありません"}
              action={
                tab === "upcoming" ? (
                  <Link href="/member/reserve" className={buttonClass("primary", "md")}>
                    <CalendarPlus size={16} />
                    打席を予約する
                  </Link>
                ) : undefined
              }
            />
          </div>
        ) : (
          list.map((r) => {
            const k = keys.find((x) => x.id === r.keyId);
            const ks = k ? keyState(k, now) : null;
            const slot = slots.find((s) => s.id === r.slotId);
            const cancellable = canCancel(r, settings, now);
            const rel = relativeDayLabel(r.date);
            return (
              <div key={r.id} className={cx("overflow-hidden rounded-2xl bg-white shadow-card", r.status === "cancelled" && "opacity-70")}>
                <div className="flex items-start gap-3.5 p-4">
                  <div className={cx("w-14 shrink-0 rounded-xl py-2 text-center", r.status === "cancelled" ? "bg-mist" : tab === "upcoming" ? "bg-navy-700 text-white" : "bg-surface")}>
                    <p className={cx("text-[10px] font-bold", tab === "upcoming" && r.status !== "cancelled" ? "text-white/70" : "text-ink-3")}>{Number(r.date.slice(5, 7))}月</p>
                    <p className="font-en text-2xl font-extrabold leading-none">{Number(r.date.slice(8))}</p>
                    <p className={cx("mt-0.5 text-[10px] font-bold", tab === "upcoming" && r.status !== "cancelled" ? "text-sun-300" : "text-ink-3")}>{fmtDate(r.date).match(/\((.)\)/)?.[1]}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {rel && r.status === "confirmed" && tab === "upcoming" && <Badge tone="sun">{rel}</Badge>}
                      <Badge tone={r.type === "lesson" ? "sun" : "blue"}>{r.type === "lesson" ? "レッスン" : "フリー練習"}</Badge>
                      {r.status === "cancelled" && <Badge tone="gray">キャンセル済</Badge>}
                      {r.status === "confirmed" && tab === "history" && <Badge tone="green">利用済み</Badge>}
                    </div>
                    <p className="font-en mt-1.5 text-xl font-extrabold leading-tight">
                      {minToTime(r.start)}–{minToTime(r.end)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-3">
                      ブース{r.booth}
                      {slot?.coach && ` ・ ${slot.coach}`}
                    </p>
                    {ks && r.status === "confirmed" && tab === "upcoming" && (
                      <div className="mt-2">
                        <KeyPill state={ks} />
                      </div>
                    )}
                  </div>
                </div>
                {tab === "upcoming" && (
                  <div className="grid grid-cols-3 border-t border-line-2 text-xs font-bold">
                    <button onClick={() => setKeyTarget(r)} className="flex items-center justify-center gap-1.5 py-3 text-navy-700 hover:bg-navy-50">
                      <KeyRound size={14} />
                      入室キー
                    </button>
                    {cancellable ? (
                      <Link href={`/member/reserve?change=${r.id}`} className="flex items-center justify-center gap-1.5 border-x border-line-2 py-3 text-ink-2 hover:bg-surface">
                        <RefreshCw size={14} />
                        変更
                      </Link>
                    ) : (
                      <span className="flex items-center justify-center gap-1.5 border-x border-line-2 py-3 text-ink-4">
                        <RefreshCw size={14} />
                        変更
                      </span>
                    )}
                    <button
                      onClick={() => setCancelTarget(r)}
                      className={cx("flex items-center justify-center gap-1.5 py-3", cancellable ? "text-red-600 hover:bg-red-50" : "text-ink-4")}
                    >
                      <CalendarX size={14} />
                      キャンセル
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {tab === "upcoming" && upcoming.length > 0 && (
        <p className="mt-4 px-1 text-[11px] leading-relaxed text-ink-3">
          ※ 変更・キャンセルは開始{settings.cancelDeadlineMin}分前まで可能です。キャンセルすると入室キーは自動的に無効になります。
        </p>
      )}

      <Sheet
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="予約のキャンセル"
        footer={
          cancelTarget && canCancel(cancelTarget, settings, now) ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="lg" onClick={() => setCancelTarget(null)}>
                戻る
              </Button>
              <Button
                variant="danger"
                size="lg"
                onClick={() => {
                  const res = cancelReservation(cancelTarget.id, "member");
                  if (res.ok) toast({ title: "予約をキャンセルしました", desc: "入室キーを無効化しました（Akerun連携）", tone: "success" });
                  else toast({ title: "キャンセルできませんでした", desc: res.message, tone: "error" });
                  setCancelTarget(null);
                }}
              >
                キャンセルする
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="lg" full onClick={() => setCancelTarget(null)}>
              閉じる
            </Button>
          )
        }
      >
        {cancelTarget && (
          <div className="space-y-3 pt-1">
            <div className="rounded-2xl bg-surface p-4">
              <p className="text-[13px] font-bold">
                {fmtDate(cancelTarget.date)} {minToTime(cancelTarget.start)}〜{minToTime(cancelTarget.end)}
              </p>
              <p className="mt-0.5 text-xs text-ink-3">
                ブース{cancelTarget.booth}・{cancelTarget.type === "lesson" ? "レッスン" : "フリー練習"}
              </p>
            </div>
            {canCancel(cancelTarget, settings, now) ? (
              <p className="text-[13px] leading-relaxed text-ink-2">この予約をキャンセルしますか？発行済みの入室キーは自動的に削除されます。</p>
            ) : (
              <p className="rounded-xl bg-red-50 px-3.5 py-3 text-xs leading-relaxed text-red-800">
                キャンセル期限（開始{settings.cancelDeadlineMin}分前）を過ぎているため、アプリからはキャンセルできません。店舗までご連絡ください。
              </p>
            )}
          </div>
        )}
      </Sheet>

      <KeySheet reservation={keyTarget} akKey={keyTarget ? (keys.find((k) => k.id === keyTarget.keyId) ?? null) : null} open={!!keyTarget} onClose={() => setKeyTarget(null)} />
    </div>
  );
}
