"use client";

import { useState } from "react";
import { CircleCheck, Clock, DoorOpen, KeyRound, LockOpen, ShieldCheck, TriangleExclamationPoint } from "lucide-react";
import { fmtDate, fmtDateTime, minToTime } from "@/lib/date";
import { cx } from "@/lib/format";
import { useNow } from "@/lib/hooks";
import { KEY_STATE_LABEL, keyState, type KeyState } from "@/lib/rules";
import { useStore } from "@/lib/store";
import type { AkerunKey, Reservation } from "@/lib/types";
import { Button, Sheet } from "../ui";
import Image from "next/image";
import entrancePhoto from "@/assets/photos/entrance-lock.webp";

export function KeyPill({ state }: { state: KeyState }) {
  const map: Record<KeyState, string> = {
    scheduled: "bg-navy-50 text-navy-700",
    active: "bg-emerald-500 text-white",
    expired: "bg-mist text-ink-3",
    revoked: "bg-red-50 text-red-700",
  };
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold", map[state])}>
      <KeyRound size={11} />
      {KEY_STATE_LABEL[state]}
    </span>
  );
}

const hm = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export function KeySheet({ reservation, akKey, open, onClose }: { reservation: Reservation | null; akKey: AkerunKey | null; open: boolean; onClose: () => void }) {
  const now = useNow(10000);
  const keyBefore = useStore((s) => s.settings.keyBeforeMin);
  const [phase, setPhase] = useState<"idle" | "opening" | "opened">("idle");
  if (!reservation || !akKey) return null;
  const st = keyState(akKey, now);

  const unlock = () => {
    setPhase("opening");
    setTimeout(() => setPhase("opened"), 1100);
  };

  return (
    <Sheet
      open={open}
      onClose={() => {
        setPhase("idle");
        onClose();
      }}
      title="入室キー"
    >
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-navy-700 to-navy-900 p-5 text-white">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-bold text-white/70">
            <DoorOpen size={14} />
            エントランス（Akerun）
          </span>
          <KeyPill state={st} />
        </div>
        <p className="mt-4 text-xs text-white/60">{fmtDate(reservation.date)} ・ ブース{reservation.booth}</p>
        <p className="font-en mt-1 text-[34px] font-extrabold leading-none tracking-tight">
          {hm(akKey.validFrom)}
          <span className="mx-1.5 text-xl text-white/50">–</span>
          {hm(akKey.validTo)}
        </p>
        <p className="mt-2 text-[11px] text-white/60">
          予約時間 {minToTime(reservation.start)}〜{minToTime(reservation.end)} の{keyBefore}分前から終了時刻まで有効
        </p>
        <div className="mt-5">
          {phase === "opened" ? (
            <div className="flex h-14 animate-pop items-center justify-center gap-2 rounded-xl bg-emerald-500 text-[15px] font-bold">
              <CircleCheck size={20} />
              解錠しました。ごゆっくりどうぞ！
            </div>
          ) : (
            <button
              disabled={st !== "active" || phase === "opening"}
              onClick={unlock}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-sun-400 text-[15px] font-bold text-ink transition active:scale-[0.98] disabled:bg-white/15 disabled:text-white/50"
            >
              {phase === "opening" ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
                  解錠しています…
                </>
              ) : (
                <>
                  <LockOpen size={20} />
                  {st === "active" ? "タップして解錠する" : st === "scheduled" ? `${hm(akKey.validFrom)}から解錠できます` : st === "revoked" ? "このキーは無効です" : "有効期限が過ぎました"}
                </>
              )}
            </button>
          )}
          {st === "scheduled" && phase === "idle" && (
            <button onClick={unlock} className="mt-2.5 w-full text-center text-[11px] font-bold text-sun-300 underline underline-offset-2">
              デモ用：有効時間内になったものとして解錠を試す
            </button>
          )}
        </div>
      </div>

      {st === "revoked" && (
        <div className="mt-3 flex gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-xs leading-relaxed text-red-800">
          <TriangleExclamationPoint size={16} className="shrink-0" />
          <span>このキーは無効化されています（{akKey.revokeReason}）。</span>
        </div>
      )}

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface p-2.5 pr-3.5">
        <Image src={entrancePhoto} alt="入口のスマートロックにスマホをかざしている様子" sizes="80px" placeholder="blur" className="h-[72px] w-[60px] shrink-0 rounded-lg object-cover object-[52%_40%]" />
        <div className="min-w-0">
          <p className="text-[13px] font-bold">入室のしかた</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-ink-3">入口のAkerunにスマホを近づけるか、上のボタンをタップすると解錠します。開始{keyBefore}分前から入室できます。</p>
        </div>
      </div>

      <dl className="mt-3 divide-y divide-line-2 rounded-xl border border-line-2 px-4 text-[13px]">
        <div className="flex justify-between py-2.5">
          <dt className="text-ink-3">発行日時</dt>
          <dd className="font-medium">{fmtDateTime(akKey.issuedAt)}</dd>
        </div>
        <div className="flex justify-between py-2.5">
          <dt className="text-ink-3">キーID</dt>
          <dd className="font-en font-medium">{akKey.id.toUpperCase().slice(0, 14)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="shrink-0 text-ink-3">合鍵URL</dt>
          <dd className="truncate font-en text-xs text-navy-600">{akKey.url}</dd>
        </div>
      </dl>
      <div className="mt-3 flex gap-2 rounded-xl bg-surface px-3.5 py-3 text-[11px] leading-relaxed text-ink-3">
        <ShieldCheck size={15} className="shrink-0 text-navy-600" />
        本番ではAkerun APIで発行された合鍵（URL・アプリ・ICカード権限）を利用します。有効期間外や予約キャンセル後は自動的に解錠できなくなります。
      </div>
      <div className="mt-4 pb-2">
        <Button variant="outline" full onClick={onClose}>
          <Clock size={16} />
          閉じる
        </Button>
      </div>
    </Sheet>
  );
}
