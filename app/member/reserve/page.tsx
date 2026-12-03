"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarCheck, CircleCheck, CircleX, GraduationCap, KeyRound, Lock, Moon, RefreshCw, Sun, UserRound, Wrench, X } from "lucide-react";
import { addDays, fmtDate, fmtDateLong, minToTime, todayStr, WEEKDAYS, parseDate } from "@/lib/date";
import { cx } from "@/lib/format";
import { useMe, useNow } from "@/lib/hooks";
import { checkReservation, daysLabel, timeBandLabel, usageOf } from "@/lib/rules";
import { useStore, toast } from "@/lib/store";
import type { CheckResult, Reservation, Slot } from "@/lib/types";
import { Badge, Button, buttonClass, Segmented, Sheet, useCloseOnHide } from "@/components/ui";
import { KeySheet } from "@/components/member/key-sheet";

type CellState = "available" | "mine" | "taken" | "block" | "past" | "restricted" | "none";

const BOOTHS = [1, 2, 3, 4];

export default function ReservePage() {
  const router = useRouter();
  const params = useSearchParams();
  const changeId = params.get("change");
  const { member, plan } = useMe();
  const slots = useStore((s) => s.slots);
  const reservations = useStore((s) => s.reservations);
  const keys = useStore((s) => s.keys);
  const settings = useStore((s) => s.settings);
  const reserve = useStore((s) => s.reserve);
  const changeReservation = useStore((s) => s.changeReservation);
  const now = useNow();
  const today = todayStr();

  const changing = changeId ? reservations.find((r) => r.id === changeId && r.status === "confirmed") : undefined;

  // 体験用リンク（/try/...）から ?date=YYYY-MM-DD&tab=lesson で初期表示を指定できる
  const [date, setDate] = useState(() => {
    if (changing) return changing.date;
    const d = params.get("date");
    const last = addDays(todayStr(), settings.reserveDaysAhead);
    return d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= todayStr() && d <= last ? d : todayStr();
  });
  const [tab, setTab] = useState<"free" | "lesson">((changing?.type ?? params.get("tab")) === "lesson" ? "lesson" : "free");
  const [showNight, setShowNight] = useState(false);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [done, setDone] = useState<Reservation | null>(null);
  const [keyOpen, setKeyOpen] = useState(false);

  useCloseOnHide(() => {
    setSelected(null);
    setDone(null);
    setKeyOpen(false);
  });

  const dates = useMemo(() => Array.from({ length: settings.reserveDaysAhead + 1 }, (_, i) => addDays(today, i)), [today, settings.reserveDaysAhead]);

  const evaluate = (slot: Slot): { state: CellState; check: CheckResult; res?: Reservation } => {
    if (!member || !plan) return { state: "none", check: { ok: false, reasons: [] } };
    const res = reservations.find((r) => r.slotId === slot.id && r.status === "confirmed");
    const check = checkReservation({ member, plan, slot, reservations, settings, excludeReservationId: changing?.id, now });
    if (slot.type === "block") return { state: "block", check, res };
    if (res && res.memberId === member.id) return { state: "mine", check, res };
    if (res) return { state: "taken", check, res };
    if (new Date(parseDate(slot.date).getTime() + slot.start * 60000) <= now) return { state: "past", check };
    if (check.ok) return { state: "available", check };
    return { state: "restricted", check };
  };

  const daySlots = useMemo(() => slots.filter((s) => s.date === date), [slots, date]);

  const changingId = changing?.id;
  const dayAvailability = (() => {
    const map: Record<string, { avail: number; allowed: boolean }> = {};
    if (!member || !plan) return map;
    const last = dates[dates.length - 1];
    // 日付チップは「店舗の空き状況」を表すため、本人の予約数による制限（同時予約・1日の回数）は含めない。
    // 判定対象の期間・他会員の予約だけに絞って計算量も抑える
    const scoped = reservations.filter((r) => r.status === "confirmed" && r.memberId !== member.id && r.date >= today && r.date <= last);
    const asActive = { ...member, status: "active" as const };
    for (const d of dates) {
      let avail = 0;
      for (const s of slots) {
        if (s.date !== d || s.type === "block") continue;
        if (checkReservation({ member: asActive, plan, slot: s, reservations: scoped, settings, excludeReservationId: changingId, now }).ok) avail++;
      }
      map[d] = { avail, allowed: plan.days.includes(parseDate(d).getDay()) };
    }
    return map;
  })();

  if (!member || !plan) return null;
  const usage = usageOf(member.id, plan, reservations, date, now);

  const nowHour = now.getHours();
  const startHour = date === today ? nowHour : showNight ? 0 : 6;
  const hours = Array.from({ length: 24 - startHour }, (_, i) => startHour + i).filter((h) => showNight || date === today || h >= 6);

  const slotAt = (booth: number, h: number) => daySlots.find((s) => s.booth === booth && s.start <= h * 60 && s.end > h * 60);
  const lessonSlots = daySlots.filter((s) => s.type === "lesson").sort((a, b) => a.start - b.start || a.booth - b.booth);

  const confirm = () => {
    if (!selected) return;
    const result = changing ? changeReservation(changing.id, selected.id) : reserve(member.id, selected.id);
    if (result.ok && result.reservation) {
      setDone(result.reservation);
      toast({ title: changing ? "予約を変更しました" : "予約が確定しました", desc: "入室キーを自動発行しました（Akerun連携）", tone: "success" });
    } else {
      toast({ title: "予約できませんでした", desc: result.reasons[0], tone: "error" });
    }
  };

  const closeSheet = () => {
    const wasDone = done;
    setSelected(null);
    setDone(null);
    if (wasDone && changing) router.replace("/member/reservations");
  };

  const selEval = selected ? evaluate(selected) : null;
  const doneKey = done ? (keys.find((k) => k.id === done.keyId) ?? null) : null;

  return (
    <div>
      {/* sub header */}
      <div className="bg-white px-4 pb-3 pt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-black">{changing ? "予約の変更" : "打席を予約する"}</h1>
          <Segmented
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "free", label: "フリー練習" },
              { value: "lesson", label: "レッスン" },
            ]}
          />
        </div>

        {changing && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-navy-50 px-3 py-2.5 text-xs text-navy-800">
            <RefreshCw size={15} className="shrink-0" />
            <span className="flex-1 leading-relaxed">
              変更前：<b>{fmtDate(changing.date)} {minToTime(changing.start)}〜 ブース{changing.booth}</b>
              <br />
              変更先の枠を選んでください
            </span>
            <Link href="/member/reservations" className="shrink-0 rounded-full bg-white p-1.5 text-ink-3" aria-label="変更をやめる">
              <X size={14} />
            </Link>
          </div>
        )}

        {member.status === "locked" && (
          <Link href="/member/mypage/card" className="mt-3 flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2.5 text-xs font-bold text-white">
            <Lock size={15} />
            <span className="flex-1">決済エラーのため予約が停止中です</span>
            <span className="flex items-center gap-0.5 underline">
              カード再登録
              <ArrowRight size={12} />
            </span>
          </Link>
        )}

        {/* dates */}
        <div className="scrollbar-none -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
          {dates.map((d) => {
            const dt = parseDate(d);
            const wd = dt.getDay();
            const av = dayAvailability[d];
            const active = d === date;
            return (
              <button
                key={d}
                onClick={() => setDate(d)}
                className={cx(
                  "flex w-[52px] shrink-0 flex-col items-center rounded-xl border py-2 transition",
                  active ? "border-navy-700 bg-navy-700 text-white shadow-md" : "border-line-2 bg-white",
                  !av?.allowed && !active && "opacity-50",
                )}
              >
                <span className={cx("text-[10px] font-bold", active ? "text-white/70" : wd === 0 ? "text-red-500" : wd === 6 ? "text-navy-500" : "text-ink-3")}>
                  {d === today ? "今日" : WEEKDAYS[wd]}
                </span>
                <span className="font-en text-lg font-extrabold leading-tight">{dt.getDate()}</span>
                <span className={cx("mt-0.5 text-[10px] font-bold", active ? "text-sun-300" : !av?.allowed ? "text-ink-4" : av.avail === 0 ? "text-ink-4" : av.avail < 8 ? "text-amber-600" : "text-navy-600")}>
                  {!av?.allowed ? "対象外" : av.avail === 0 ? "×" : av.avail < 8 ? "△" : "○"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* plan rule summary */}
      <div className="border-y border-line-2 bg-surface px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-bold text-ink-2">{plan.name}プラン</span>
          <RuleChip label="同時予約" value={`${usage.concurrent}/${plan.maxConcurrent}枠`} full={usage.concurrent >= plan.maxConcurrent} />
          <RuleChip label={date === today ? "本日" : fmtDate(date)} value={`${usage.sameDay}/${plan.maxPerDay}回`} full={usage.sameDay >= plan.maxPerDay} />
          {plan.lessonPerMonth > 0 && <RuleChip label="レッスン" value={`${usage.lessons}/${plan.lessonPerMonth}回`} full={usage.lessons >= plan.lessonPerMonth} />}
          <span className="text-ink-3">
            {daysLabel(plan.days)}・{timeBandLabel(plan)}
          </span>
        </div>
      </div>

      {tab === "free" ? (
        <div className="px-3 pt-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[13px] font-bold">{fmtDateLong(date)}</p>
            {date !== today && (
              <button onClick={() => setShowNight(!showNight)} className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-2 shadow-card">
                {showNight ? <Sun size={12} /> : <Moon size={12} />}
                {showNight ? "6時以降のみ" : "深夜・早朝も表示"}
              </button>
            )}
          </div>
          <div className="rounded-xl bg-white shadow-card">
            <div className="sticky top-14 z-10 grid grid-cols-[52px_repeat(4,1fr)] rounded-t-xl border-b border-line-2 bg-white/95 backdrop-blur">
              <span />
              {BOOTHS.map((b) => (
                <span key={b} className="py-2 text-center">
                  <span className="font-en block text-[9px] font-bold text-ink-4">BOOTH</span>
                  <span className="font-en text-sm font-extrabold text-navy-700">{b}</span>
                </span>
              ))}
            </div>
            {hours.map((h) => (
              <div key={h} className="grid grid-cols-[52px_repeat(4,1fr)] border-b border-line-2 last:border-0">
                <span className="font-en flex items-center justify-center text-xs font-bold text-ink-3">{minToTime(h * 60)}</span>
                {BOOTHS.map((b) => {
                  const s = slotAt(b, h);
                  if (!s)
                    return (
                      <span key={b} className="m-1 grid h-11 place-items-center rounded-lg text-xs text-ink-4">
                        —
                      </span>
                    );
                  const ev = evaluate(s);
                  return <Cell key={b} slot={s} state={ev.state} onClick={() => setSelected(s)} />;
                })}
              </div>
            ))}
          </div>
          <Legend />
          {date === today && <p className="mt-1 px-1 text-[10px] text-ink-4">※ 本日の過去の時間帯は表示していません</p>}
        </div>
      ) : (
        <div className="space-y-2.5 px-4 pt-4">
          <p className="text-[13px] font-bold">{fmtDateLong(date)} のレッスン</p>
          {plan.lessonPerMonth === 0 && (
            <div className="flex gap-2 rounded-xl bg-sun-50 px-3.5 py-3 text-xs leading-relaxed text-sun-700">
              <GraduationCap size={16} className="shrink-0" />
              レッスン枠はプレミアムプラン（レッスン月4回付き）の会員様が予約できます。プラン変更はマイページから申請できます。
            </div>
          )}
          {lessonSlots.length === 0 ? (
            <div className="rounded-xl bg-white px-4 py-10 text-center text-xs text-ink-3 shadow-card">この日のレッスン枠はありません</div>
          ) : (
            lessonSlots.map((s) => {
              const ev = evaluate(s);
              return (
                <button key={s.id} onClick={() => setSelected(s)} className="flex w-full items-center gap-3 rounded-xl bg-white p-3.5 text-left shadow-card transition active:scale-[0.99]">
                  <div className="w-14 shrink-0 rounded-lg bg-sun-50 py-2 text-center">
                    <p className="font-en text-base font-extrabold leading-none text-ink">{minToTime(s.start)}</p>
                    <p className="font-en mt-1 text-[10px] text-ink-3">〜{minToTime(s.end)}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold">{s.title ?? "レッスン"}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-3">
                      <UserRound size={11} />
                      {s.coach ?? "担当コーチ"}・ブース{s.booth}・60分
                    </p>
                  </div>
                  <StateTag state={ev.state} />
                </button>
              );
            })
          )}
        </div>
      )}

      {/* confirm sheet */}
      <Sheet
        open={!!selected}
        onClose={closeSheet}
        title={done ? undefined : changing ? "予約の変更" : "予約内容の確認"}
        footer={
          done ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="lg" onClick={() => router.push("/member/reservations")}>
                予約一覧へ
              </Button>
              <Button size="lg" onClick={() => setKeyOpen(true)}>
                <KeyRound size={18} />
                入室キー
              </Button>
            </div>
          ) : selEval && (selEval.state === "available" || selEval.state === "restricted") ? (
            <Button size="lg" full disabled={!selEval.check.ok} onClick={confirm}>
              <CalendarCheck size={18} />
              {changing ? "この枠に変更する" : "予約を確定する"}
            </Button>
          ) : (
            <Button size="lg" variant="outline" full onClick={closeSheet}>
              閉じる
            </Button>
          )
        }
      >
        {selected && selEval && !done && (
          <div className="space-y-3 pt-1">
            <div className="rounded-2xl border border-line-2 p-4">
              <div className="flex items-center gap-2">
                <Badge tone={selected.type === "lesson" ? "sun" : selected.type === "block" ? "gray" : "blue"}>
                  {selected.type === "lesson" ? "レッスン" : selected.type === "block" ? "メンテナンス" : "フリー練習"}
                </Badge>
                <span className="text-xs text-ink-3">ブース{selected.booth}</span>
              </div>
              <p className="mt-2 text-[13px] font-bold text-ink-2">{fmtDateLong(selected.date)}</p>
              <p className="font-en mt-1 text-[28px] font-extrabold leading-none">
                {minToTime(selected.start)}
                <span className="mx-1 text-lg text-ink-4">–</span>
                {minToTime(selected.end)}
              </p>
              {selected.type === "lesson" && (
                <p className="mt-2 text-xs text-ink-2">
                  {selected.title}／担当：{selected.coach}
                </p>
              )}
              {selected.type === "block" && <p className="mt-2 text-xs text-ink-2">{selected.note ?? "メンテナンスのためご利用いただけません"}</p>}
              {changing && (
                <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-[11px] text-ink-3">
                  変更前：{fmtDate(changing.date)} {minToTime(changing.start)}〜{minToTime(changing.end)} ブース{changing.booth}
                </p>
              )}
            </div>

            {selEval.state === "mine" ? (
              <div className="flex gap-2 rounded-xl bg-sun-50 px-3.5 py-3 text-xs text-sun-700">
                <CircleCheck size={16} className="shrink-0" />
                ご予約済みの枠です。変更・キャンセルは「予約一覧」から行えます。
              </div>
            ) : selEval.state === "taken" ? (
              <div className="flex gap-2 rounded-xl bg-mist px-3.5 py-3 text-xs text-ink-2">
                <CircleX size={16} className="shrink-0" />
                この枠はすでに他の会員様が予約済みです。
              </div>
            ) : selEval.state === "block" ? (
              <div className="flex gap-2 rounded-xl bg-mist px-3.5 py-3 text-xs text-ink-2">
                <Wrench size={16} className="shrink-0" />
                メンテナンスのため予約を受け付けていません。
              </div>
            ) : selEval.state === "past" ? (
              <div className="flex gap-2 rounded-xl bg-mist px-3.5 py-3 text-xs text-ink-2">
                <CircleX size={16} className="shrink-0" />
                受付が終了した枠です。
              </div>
            ) : selEval.check.ok ? (
              <>
                <div className="rounded-xl bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800">
                  <p className="flex items-center gap-1.5 font-bold">
                    <CircleCheck size={15} />
                    ご予約いただけます
                  </p>
                  <ul className="mt-1.5 space-y-0.5 pl-5 text-[11px] leading-relaxed text-emerald-700">
                    <li>・{plan.name}プランの利用可能時間内です</li>
                    <li>
                      ・同時予約 {usage.concurrent - (changing ? 1 : 0)} → {usage.concurrent - (changing ? 1 : 0) + 1} 枠（上限{plan.maxConcurrent}枠）
                    </li>
                    {selected.type === "lesson" && (
                      <li>
                        ・今月のレッスン {usage.lessons}/{plan.lessonPerMonth}回
                      </li>
                    )}
                  </ul>
                </div>
                <div className="flex gap-2.5 rounded-xl bg-navy-50 px-3.5 py-3 text-xs leading-relaxed text-navy-800">
                  <KeyRound size={16} className="mt-0.5 shrink-0" />
                  <span>
                    予約確定と同時に入室キーを自動発行します。
                    <br />
                    有効時間：<b className="font-en">{minToTime(Math.max(0, selected.start - settings.keyBeforeMin))}〜{minToTime(selected.end + settings.keyAfterMin)}</b>
                  </span>
                </div>
                <p className="px-1 text-[11px] leading-relaxed text-ink-3">※ キャンセル・変更は開始{settings.cancelDeadlineMin}分前まで可能です。</p>
              </>
            ) : (
              <div className="rounded-xl bg-red-50 px-3.5 py-3 text-xs text-red-800">
                <p className="flex items-center gap-1.5 font-bold">
                  <CircleX size={15} />
                  この枠は予約できません
                </p>
                <ul className="mt-1.5 space-y-1 pl-5 text-[11px] leading-relaxed">
                  {selEval.check.reasons.map((r) => (
                    <li key={r}>・{r}</li>
                  ))}
                </ul>
                {member.status === "locked" && (
                  <Link href="/member/mypage/card" className={buttonClass("danger", "sm", false, "mt-3")}>
                    カード情報を再登録する
                  </Link>
                )}
                {plan.lessonPerMonth === 0 && selected.type === "lesson" && (
                  <Link href="/member/mypage/plan" className={buttonClass("outline", "sm", false, "mt-3")}>
                    プラン変更を申請する
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        {done && (
          <div className="pb-2 pt-6 text-center">
            <div className="mx-auto grid h-16 w-16 animate-pop place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
              <CircleCheck size={34} />
            </div>
            <h2 className="mt-4 text-lg font-black">{changing ? "予約を変更しました" : "予約が確定しました"}</h2>
            <p className="mt-1 text-xs text-ink-3">確認メッセージをLINEでお送りしました（デモ）</p>
            <div className="mt-5 rounded-2xl bg-surface p-4 text-left">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-bold">
                  {fmtDate(done.date)} {minToTime(done.start)}〜{minToTime(done.end)}
                </p>
                <Badge tone="navy">ブース{done.booth}</Badge>
              </div>
              {doneKey && (
                <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-white px-3 py-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy-700 text-sun-400">
                    <KeyRound size={16} />
                  </span>
                  <div className="text-xs">
                    <p className="font-bold">入室キーを発行しました</p>
                    <p className="font-en text-ink-3">
                      {new Date(doneKey.validFrom).toTimeString().slice(0, 5)}〜{new Date(doneKey.validTo).toTimeString().slice(0, 5)} 有効
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Sheet>

      <KeySheet reservation={done} akKey={doneKey} open={keyOpen} onClose={() => setKeyOpen(false)} />
    </div>
  );
}

function RuleChip({ label, value, full }: { label: string; value: string; full: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold", full ? "bg-sun-100 text-sun-700" : "bg-white text-ink-2 ring-1 ring-inset ring-line")}>
      {label}
      <span className="font-en">{value}</span>
    </span>
  );
}

function Cell({ slot, state, onClick }: { slot: Slot; state: CellState; onClick: () => void }) {
  const lesson = slot.type === "lesson";
  const base = "m-1 flex h-11 flex-col items-center justify-center rounded-lg text-xs font-bold transition active:scale-95";
  if (state === "available")
    return (
      <button onClick={onClick} className={cx(base, lesson ? "bg-sun-100 text-sun-700 hover:bg-sun-200" : "bg-navy-50 text-navy-700 hover:bg-navy-100")}>
        <span className="text-base leading-none">{lesson ? "L" : "○"}</span>
        {lesson && <span className="text-[8px]">レッスン</span>}
      </button>
    );
  if (state === "mine")
    return (
      <button onClick={onClick} className={cx(base, "bg-sun-400 text-ink shadow-sm")}>
        <CircleCheck size={14} />
        <span className="text-[9px]">予約中</span>
      </button>
    );
  if (state === "block")
    return (
      <button onClick={onClick} className={cx(base, "hatch bg-mist text-ink-3")}>
        <Wrench size={13} />
        <span className="text-[8px]">メンテ</span>
      </button>
    );
  if (state === "restricted")
    return (
      <button onClick={onClick} className={cx(base, "border border-dashed border-line text-ink-4")}>
        <Lock size={12} />
        <span className="text-[8px]">{lesson ? "レッスン" : "対象外"}</span>
      </button>
    );
  if (state === "taken")
    return (
      <button onClick={onClick} className={cx(base, "bg-surface text-ink-4")}>
        ×
      </button>
    );
  return (
    <button onClick={onClick} className={cx(base, "text-ink-4")}>
      –
    </button>
  );
}

function StateTag({ state }: { state: CellState }) {
  const map: Record<CellState, [string, string]> = {
    available: ["予約可", "bg-navy-700 text-white"],
    mine: ["予約中", "bg-sun-400 text-ink"],
    taken: ["満席", "bg-mist text-ink-3"],
    block: ["休止", "bg-mist text-ink-3"],
    past: ["受付終了", "bg-mist text-ink-3"],
    restricted: ["対象外", "border border-line text-ink-3"],
    none: ["—", "text-ink-4"],
  };
  const [label, cls] = map[state];
  return <span className={cx("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold", cls)}>{label}</span>;
}

function Legend() {
  const items: [string, string][] = [
    ["bg-navy-50 text-navy-700", "○ 予約可"],
    ["bg-sun-100 text-sun-700", "L レッスン"],
    ["bg-sun-400 text-ink", "予約中"],
    ["bg-surface text-ink-4", "× 予約済"],
    ["border border-dashed border-line text-ink-4", "対象外"],
    ["hatch bg-mist text-ink-3", "メンテ"],
  ];
  return (
    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 px-1">
      {items.map(([cls, label]) => (
        <span key={label} className="flex items-center gap-1 text-[10px] text-ink-3">
          <span className={cx("inline-block h-3.5 w-3.5 rounded", cls)} />
          {label}
        </span>
      ))}
    </div>
  );
}
