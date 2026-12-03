"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, GraduationCap, KeyRound, Plus, Trash, UserRound, Wrench } from "lucide-react";
import { addDays, fmtDate, fmtDateLong, fmtDateTime, minToTime, parseDate, timeToMin, todayStr, WEEKDAYS, weekday } from "@/lib/date";
import { cx } from "@/lib/format";
import { useNow } from "@/lib/hooks";
import { keyState, KEY_STATE_LABEL } from "@/lib/rules";
import { useStore, toast, planOf } from "@/lib/store";
import type { Slot, SlotType } from "@/lib/types";
import { Badge, Button, Field, Input, Modal, Segmented, Select, StatusBadge, useCloseOnHide } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";

const ROW = 48;
const BOOTHS = [1, 2, 3, 4];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function SchedulePage() {
  const slots = useStore((s) => s.slots);
  const reservations = useStore((s) => s.reservations);
  const members = useStore((s) => s.members);
  const now = useNow();
  const today = todayStr();
  const [date, setDate] = useState(today);
  const [view, setView] = useState<"day" | "week">("day");
  const [detail, setDetail] = useState<Slot | null>(null);
  const [create, setCreate] = useState<{ booth: number; hour: number } | null>(null);
  const [blockOpen, setBlockOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  useCloseOnHide(() => {
    setDetail(null);
    setCreate(null);
    setBlockOpen(false);
  });

  useEffect(() => {
    if (view === "day" && scrollRef.current) scrollRef.current.scrollTop = ROW * 7;
  }, [view]);

  const daySlots = useMemo(() => slots.filter((s) => s.date === date), [slots, date]);
  const resBySlot = useMemo(() => {
    const m = new Map<string, (typeof reservations)[number]>();
    for (const r of reservations) if (r.status === "confirmed") m.set(r.slotId, r);
    return m;
  }, [reservations]);

  const dayRes = reservations.filter((r) => r.date === date && r.status === "confirmed");
  const bookable = daySlots.filter((s) => s.type !== "block").length;
  const lessonsCount = daySlots.filter((s) => s.type === "lesson").length;
  const blocksCount = daySlots.filter((s) => s.type === "block").length;

  const weekStart = addDays(date, -((weekday(date) + 6) % 7));
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isPast = (s: Slot) => s.date < today || (s.date === today && s.end <= nowMin);

  return (
    <div>
      <PageHeader
        title="予約カレンダー・枠管理"
        desc="フリー練習枠・レッスン枠の作成／追加、メンテナンス（ブロック）設定をカレンダー上で行えます。"
        actions={
          <>
            <Button variant="outline" onClick={() => setBlockOpen(true)}>
              <Wrench size={16} />
              メンテナンス設定
            </Button>
            <Button onClick={() => setCreate({ booth: 1, hour: 10 })}>
              <CalendarPlus size={16} />
              枠を追加
            </Button>
          </>
        }
      />

      {/* toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-line">
            <button onClick={() => setDate(addDays(date, view === "day" ? -1 : -7))} className="grid h-9 w-9 place-items-center hover:bg-mist" aria-label="前へ">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => setDate(today)} className="h-9 border-x border-line px-3 text-xs font-bold hover:bg-mist">
              今日
            </button>
            <button onClick={() => setDate(addDays(date, view === "day" ? 1 : 7))} className="grid h-9 w-9 place-items-center hover:bg-mist" aria-label="次へ">
              <ChevronRight size={18} />
            </button>
          </div>
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="h-9 rounded-lg border border-line px-2.5 text-sm" />
          <p className="ml-1 text-[15px] font-bold">{view === "day" ? fmtDateLong(date) : `${fmtDate(weekDates[0])} 〜 ${fmtDate(weekDates[6])}`}</p>
        </div>
        <div className="flex items-center gap-3">
          {view === "day" && (
            <div className="hidden items-center gap-3 text-xs text-ink-3 md:flex">
              <span>
                予約 <b className="tabular text-ink">{dayRes.length}</b>/{bookable}枠
              </span>
              <span>
                レッスン枠 <b className="tabular text-ink">{lessonsCount}</b>
              </span>
              <span>
                ブロック <b className="tabular text-ink">{blocksCount}</b>
              </span>
            </div>
          )}
          <Segmented
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: "day", label: "日" },
              { value: "week", label: "週" },
            ]}
          />
        </div>
      </div>

      {view === "day" ? (
        <div className="overflow-hidden rounded-xl bg-white shadow-card">
          <div className="grid grid-cols-[64px_repeat(4,minmax(150px,1fr))] border-b border-line-2 bg-surface/60">
            <span />
            {BOOTHS.map((b) => (
              <div key={b} className="border-l border-line-2 px-3 py-2.5">
                <p className="text-[13px] font-bold">ブース{b}</p>
                <p className="text-[10px] text-ink-3">{b === 4 ? "レッスン兼用" : "フリー練習"}</p>
              </div>
            ))}
          </div>
          <div ref={scrollRef} className="max-h-[68vh] overflow-auto">
            <div className="relative grid min-w-[680px] grid-cols-[64px_repeat(4,minmax(150px,1fr))]" style={{ height: ROW * 24 }}>
              {/* hour labels */}
              <div className="relative">
                {HOURS.map((h) => (
                  <span key={h} className="tabular absolute right-2 -translate-y-1/2 text-[11px] text-ink-3" style={{ top: h * ROW }}>
                    {h === 0 ? "" : `${h}:00`}
                  </span>
                ))}
              </div>
              {BOOTHS.map((b) => (
                <div key={b} className="relative border-l border-line-2">
                  {HOURS.map((h) => (
                    <button
                      key={h}
                      onClick={() => setCreate({ booth: b, hour: h })}
                      className="group absolute inset-x-0 border-t border-line-2 hover:bg-navy-50/60"
                      style={{ top: h * ROW, height: ROW }}
                      aria-label={`ブース${b} ${h}時に枠を追加`}
                    >
                      <Plus size={14} className="mx-auto text-navy-500 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                  {daySlots
                    .filter((s) => s.booth === b)
                    .map((s) => {
                      const r = resBySlot.get(s.id);
                      const m = r ? members.find((x) => x.id === r.memberId) : undefined;
                      const past = isPast(s);
                      return (
                        <button
                          key={s.id}
                          onClick={() => setDetail(s)}
                          className={cx(
                            "absolute inset-x-1 overflow-hidden rounded-md px-2 py-1 text-left text-[11px] leading-tight transition hover:z-10 hover:shadow-pop",
                            s.type === "block"
                              ? "hatch bg-mist text-ink-2 ring-1 ring-inset ring-line"
                              : r
                                ? s.type === "lesson"
                                  ? "bg-sun-400 text-ink"
                                  : "bg-navy-700 text-white"
                                : s.type === "lesson"
                                  ? "bg-sun-50 text-sun-700 ring-1 ring-inset ring-sun-300"
                                  : "bg-white text-ink-3 ring-1 ring-inset ring-line hover:ring-navy-300",
                            past && "opacity-55",
                          )}
                          style={{ top: (s.start / 60) * ROW + 2, height: ((s.end - s.start) / 60) * ROW - 4 }}
                        >
                          <span className="tabular block text-[10px] opacity-75">
                            {minToTime(s.start)}–{minToTime(s.end)}
                          </span>
                          {s.type === "block" ? (
                            <span className="flex items-center gap-1 font-bold">
                              <Wrench size={11} />
                              {s.note ?? "メンテナンス"}
                            </span>
                          ) : r ? (
                            <span className="block truncate font-bold">
                              {m?.name ?? "会員"}
                              {s.type === "lesson" && <span className="font-normal">・レッスン</span>}
                            </span>
                          ) : s.type === "lesson" ? (
                            <span className="block truncate font-bold">
                              {s.title}・{s.coach}
                            </span>
                          ) : (
                            <span className="block">空き</span>
                          )}
                        </button>
                      );
                    })}
                </div>
              ))}
              {date === today && (
                <div className="pointer-events-none absolute left-16 right-0 z-20 flex items-center" style={{ top: (nowMin / 60) * ROW }}>
                  <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-red-500" />
                  <span className="h-0.5 flex-1 bg-red-500" />
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-4 border-t border-line-2 px-4 py-3 text-[11px] text-ink-3">
            <LegendItem cls="bg-white ring-1 ring-inset ring-line" label="フリー練習枠（空き）" />
            <LegendItem cls="bg-navy-700" label="フリー練習（予約あり）" />
            <LegendItem cls="bg-sun-50 ring-1 ring-inset ring-sun-300" label="レッスン枠（空き）" />
            <LegendItem cls="bg-sun-400" label="レッスン（予約あり）" />
            <LegendItem cls="hatch bg-mist ring-1 ring-inset ring-line" label="メンテナンス（ブロック）" />
            <span className="ml-auto">空いている時間をクリックすると枠を追加できます</span>
          </div>
        </div>
      ) : (
        <WeekView dates={weekDates} onPick={(d) => { setDate(d); setView("day"); }} />
      )}

      <SlotDetail slot={detail} onClose={() => setDetail(null)} />
      <CreateSlotModal initial={create} date={date} onClose={() => setCreate(null)} />
      <BlockModal open={blockOpen} date={date} onClose={() => setBlockOpen(false)} />
    </div>
  );
}

function LegendItem({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cx("h-3 w-3 rounded", cls)} />
      {label}
    </span>
  );
}

/* ---------------- week heatmap ---------------- */
function WeekView({ dates, onPick }: { dates: string[]; onPick: (d: string) => void }) {
  const slots = useStore((s) => s.slots);
  const reservations = useStore((s) => s.reservations);
  const today = todayStr();
  const [hover, setHover] = useState<{ d: string; h: number } | null>(null);
  const SCALE = ["bg-white", "bg-navy-100", "bg-navy-300", "bg-navy-500", "bg-navy-700"];

  const weekSlots = useMemo(() => slots.filter((s) => dates.includes(s.date)), [slots, dates]);
  const weekRes = useMemo(() => reservations.filter((r) => r.status === "confirmed" && dates.includes(r.date)), [reservations, dates]);

  const cell = (d: string, h: number) => {
    const ss = weekSlots.filter((s) => s.date === d && s.start <= h * 60 && s.end > h * 60);
    const open = ss.filter((s) => s.type !== "block").length;
    const booked = weekRes.filter((r) => r.date === d && r.start <= h * 60 && r.end > h * 60).length;
    const blocked = ss.filter((s) => s.type === "block").length;
    return { open, booked, blocked };
  };

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-[11px]">
          <thead>
            <tr className="border-b border-line-2 bg-surface/60">
              <th className="w-16" />
              {dates.map((d) => {
                const wd = parseDate(d).getDay();
                return (
                  <th key={d} className="px-1 py-2.5">
                    <button onClick={() => onPick(d)} className={cx("w-full rounded-md py-1 font-bold hover:bg-navy-50", d === today && "bg-navy-700 text-white hover:bg-navy-700")}>
                      <span className={cx("block text-[10px]", d === today ? "text-white/70" : wd === 0 ? "text-red-500" : wd === 6 ? "text-navy-500" : "text-ink-3")}>{WEEKDAYS[wd]}</span>
                      <span className="text-sm">{parseDate(d).getDate()}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {HOURS.map((h) => (
              <tr key={h}>
                <td className="tabular pr-2 text-right text-ink-3">{h}:00</td>
                {dates.map((d) => {
                  const c = cell(d, h);
                  const active = hover?.d === d && hover?.h === h;
                  return (
                    <td key={d} className="p-[1px]">
                      <button
                        onClick={() => onPick(d)}
                        onMouseEnter={() => setHover({ d, h })}
                        onMouseLeave={() => setHover(null)}
                        className={cx(
                          "relative h-7 w-full rounded-[4px] text-[10px] font-bold transition",
                          c.open === 0 ? "hatch bg-mist text-ink-4" : SCALE[Math.min(4, c.booked)],
                          c.booked >= 3 ? "text-white" : "text-ink-2",
                          active && "ring-2 ring-sun-400",
                        )}
                      >
                        {c.open === 0 ? "—" : c.booked ? `${c.booked}/${c.open}` : ""}
                        {active && (
                          <span className="absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-left text-[11px] font-normal text-white shadow-pop">
                            <span className="block text-white/60">
                              {fmtDate(d)} {h}:00〜{h + 1}:00
                            </span>
                            <span className="font-bold">
                              予約 {c.booked} / 受付 {c.open} 打席
                            </span>
                            {c.blocked > 0 && <span className="block text-white/70">メンテナンス {c.blocked}打席</span>}
                          </span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line-2 px-4 py-3 text-[11px] text-ink-3">
        <span className="font-bold text-ink-2">予約数（4打席中）</span>
        {SCALE.map((c, i) => (
          <span key={c} className="flex items-center gap-1">
            <span className={cx("h-3 w-5 rounded-sm ring-1 ring-inset ring-line-2", c)} />
            {i === 4 ? "4" : i}
          </span>
        ))}
        <span className="flex items-center gap-1">
          <span className="hatch h-3 w-5 rounded-sm bg-mist" />
          受付なし
        </span>
        <span className="ml-auto">日付・セルをクリックすると日表示に切り替わります</span>
      </div>
    </div>
  );
}

/* ---------------- slot detail ---------------- */
function SlotDetail({ slot, onClose }: { slot: Slot | null; onClose: () => void }) {
  const reservations = useStore((s) => s.reservations);
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const keys = useStore((s) => s.keys);
  const slots = useStore((s) => s.slots);
  const updateSlot = useStore((s) => s.updateSlot);
  const deleteSlot = useStore((s) => s.deleteSlot);
  const removeBlock = useStore((s) => s.removeBlock);
  const cancelReservation = useStore((s) => s.cancelReservation);
  const [title, setTitle] = useState("");
  const [coach, setCoach] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);

  const live = slot ? slots.find((s) => s.id === slot.id) : null;
  if (!slot || !live) return null;
  const r = reservations.find((x) => x.slotId === live.id && x.status === "confirmed");
  const m = r ? members.find((x) => x.id === r.memberId) : undefined;
  const k = r ? keys.find((x) => x.id === r.keyId) : undefined;

  const close = () => {
    setConfirmCancel(false);
    setTitle("");
    setCoach("");
    onClose();
  };

  return (
    <Modal open={!!slot} onClose={close} title="枠の詳細">
      <div className="space-y-4">
        <div className="flex items-start justify-between rounded-xl bg-surface p-4">
          <div>
            <p className="text-xs text-ink-3">{fmtDateLong(live.date)}・ブース{live.booth}</p>
            <p className="font-en mt-1 text-2xl font-bold">
              {minToTime(live.start)} – {minToTime(live.end)}
            </p>
          </div>
          <Badge tone={live.type === "lesson" ? "sun" : live.type === "block" ? "gray" : "blue"}>{live.type === "lesson" ? "レッスン枠" : live.type === "block" ? "メンテナンス" : "フリー練習枠"}</Badge>
        </div>

        {live.type === "lesson" && !r && (
          <p className="flex items-center gap-2 text-[13px] text-ink-2">
            <GraduationCap size={16} className="text-sun-600" />
            {live.title}／担当：{live.coach}
          </p>
        )}
        {live.type === "block" && (
          <p className="flex items-center gap-2 text-[13px] text-ink-2">
            <Wrench size={16} />
            {live.note ?? "メンテナンス"}
          </p>
        )}

        {r && m && (
          <div className="rounded-xl border border-line-2">
            <div className="flex items-center justify-between border-b border-line-2 px-4 py-3">
              <p className="flex items-center gap-2 text-[13px] font-bold">
                <UserRound size={15} />
                予約者
              </p>
              <StatusBadge status={m.status} />
            </div>
            <div className="space-y-1.5 px-4 py-3 text-[13px]">
              <Link href={`/admin/members/${m.id}`} className="text-[15px] font-bold text-navy-700 hover:underline">
                {m.name}
              </Link>
              <p className="text-xs text-ink-3">
                {m.memberNo}・{planOf(plans, m.planId).name}プラン・{m.phone}
              </p>
              <p className="text-xs text-ink-3">予約日時：{fmtDateTime(r.createdAt)}</p>
              {k && (
                <p className="flex items-center gap-1.5 text-xs text-ink-2">
                  <KeyRound size={13} />
                  入室キー：{KEY_STATE_LABEL[keyState(k)]}（{new Date(k.validFrom).toTimeString().slice(0, 5)}〜{new Date(k.validTo).toTimeString().slice(0, 5)}）
                </p>
              )}
            </div>
          </div>
        )}

        {/* actions */}
        {r ? (
          confirmCancel ? (
            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-[13px] font-bold text-red-800">この予約を店舗側でキャンセルしますか？</p>
              <p className="mt-1 text-xs text-red-700">会員へLINEで通知し、発行済みの入室キーを削除します。</p>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setConfirmCancel(false)}>
                  やめる
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    cancelReservation(r.id, "admin");
                    toast({ title: "予約をキャンセルしました", desc: "入室キーを削除し、会員に通知しました", tone: "success" });
                    setConfirmCancel(false);
                  }}
                >
                  キャンセルする
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" full onClick={() => setConfirmCancel(true)} className="text-red-600">
              予約を店舗側でキャンセル
            </Button>
          )
        ) : live.type === "block" ? (
          <Button
            full
            onClick={() => {
              removeBlock(live.id);
              toast({ title: "ブロックを解除しました", desc: "通常のフリー練習枠に戻しました", tone: "success" });
              close();
            }}
          >
            ブロックを解除してフリー枠に戻す
          </Button>
        ) : (
          <div className="space-y-3">
            {live.type === "free" ? (
              <div className="rounded-xl border border-line-2 p-4">
                <p className="text-xs font-bold text-ink-2">レッスン枠に変更</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Input placeholder="レッスン名" value={title} onChange={(e) => setTitle(e.target.value)} />
                  <Input placeholder="担当コーチ" value={coach} onChange={(e) => setCoach(e.target.value)} />
                </div>
                <Button
                  variant="soft"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    updateSlot(live.id, { type: "lesson", title: title || "ワンポイントレッスン", coach: coach || "担当コーチ" });
                    toast({ title: "レッスン枠に変更しました", tone: "success" });
                    close();
                  }}
                >
                  <GraduationCap size={14} />
                  レッスン枠にする
                </Button>
              </div>
            ) : (
              <Button
                variant="soft"
                full
                onClick={() => {
                  updateSlot(live.id, { type: "free", title: undefined, coach: undefined });
                  toast({ title: "フリー練習枠に変更しました", tone: "success" });
                  close();
                }}
              >
                フリー練習枠に変更
              </Button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  const res = updateSlot(live.id, { type: "block", title: "メンテナンス", note: "メンテナンス", coach: undefined });
                  if (res.ok) toast({ title: "メンテナンス（ブロック）に設定しました", tone: "success" });
                  else toast({ title: "設定できませんでした", desc: res.message, tone: "error" });
                  close();
                }}
              >
                <Wrench size={15} />
                ブロック
              </Button>
              <Button
                variant="outline"
                className="text-red-600"
                onClick={() => {
                  const res = deleteSlot(live.id);
                  if (res.ok) toast({ title: "枠を削除しました", tone: "success" });
                  else toast({ title: "削除できませんでした", desc: res.message, tone: "error" });
                  close();
                }}
              >
                <Trash size={15} />
                枠を削除
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ---------------- create slots ---------------- */
function CreateSlotModal({ initial, date, onClose }: { initial: { booth: number; hour: number } | null; date: string; onClose: () => void }) {
  const addSlots = useStore((s) => s.addSlots);
  const settings = useStore((s) => s.settings);
  const [form, setForm] = useState({
    type: "free" as Exclude<SlotType, "block">,
    date,
    booths: [1] as number[],
    start: "10:00",
    end: "11:00",
    length: 60,
    repeat: "none" as "none" | "weekly",
    until: addDays(date, 27),
    title: "ワンポイントレッスン",
    coach: "田中コーチ",
  });
  const [lastInit, setLastInit] = useState<typeof initial>(null);
  if (initial && initial !== lastInit) {
    setLastInit(initial);
    setForm((f) => ({
      ...f,
      date,
      booths: [initial.booth],
      start: minToTime(initial.hour * 60),
      end: minToTime(Math.min(24, initial.hour + 1) * 60),
      until: addDays(date, 27),
    }));
  }
  if (!initial) return null;

  const startMin = timeToMin(form.start);
  const endMin = form.end === "24:00" ? 1440 : timeToMin(form.end);
  const dates: string[] = [];
  if (form.repeat === "none") dates.push(form.date);
  else for (let d = form.date; d <= form.until; d = addDays(d, 7)) dates.push(d);
  const units: { start: number; end: number }[] = [];
  for (let t = startMin; t + form.length <= endMin; t += form.length) units.push({ start: t, end: t + form.length });
  const total = dates.length * form.booths.length * units.length;
  const valid = endMin > startMin && units.length > 0 && form.booths.length > 0;

  const submit = () => {
    const list: Omit<Slot, "id">[] = [];
    for (const d of dates)
      for (const b of form.booths)
        for (const u of units)
          list.push({ date: d, booth: b, start: u.start, end: u.end, type: form.type, title: form.type === "lesson" ? form.title : undefined, coach: form.type === "lesson" ? form.coach : undefined });
    const res = addSlots(list);
    toast({
      title: `${res.added}枠を追加しました`,
      desc: res.skipped ? `既存の枠と重なる${res.skipped}枠はスキップしました` : "会員アプリに即時反映されます",
      tone: res.added ? "success" : "error",
    });
    onClose();
  };

  const hourOpts = Array.from({ length: 25 }, (_, i) => minToTime(i * 60));

  return (
    <Modal
      open
      onClose={onClose}
      title="枠を追加"
      size="lg"
      footer={
        <>
          <span className="mr-auto self-center text-xs text-ink-3">
            作成予定：<b className="tabular text-ink">{valid ? total : 0}</b>枠
          </span>
          <Button variant="outline" onClick={onClose}>
            キャンセル
          </Button>
          <Button disabled={!valid} onClick={submit}>
            <CalendarPlus size={16} />
            枠を作成
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-2 text-xs font-bold text-ink-2">枠の種類</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { v: "free" as const, label: "フリー練習枠", desc: "会員が自由に打席を予約" },
              { v: "lesson" as const, label: "レッスン枠", desc: "コーチ付き・対象プランのみ予約可" },
            ].map((o) => (
              <button
                key={o.v}
                onClick={() => setForm({ ...form, type: o.v })}
                className={cx("rounded-xl border-2 p-3 text-left transition", form.type === o.v ? "border-navy-700 bg-navy-50" : "border-line-2 hover:border-navy-200")}
              >
                <p className="text-[13px] font-bold">{o.label}</p>
                <p className="text-[11px] text-ink-3">{o.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {form.type === "lesson" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="レッスン名">
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="担当コーチ">
              <Input value={form.coach} onChange={(e) => setForm({ ...form, coach: e.target.value })} />
            </Field>
          </div>
        )}

        <div>
          <p className="mb-2 text-xs font-bold text-ink-2">対象ブース</p>
          <div className="flex flex-wrap gap-2">
            {BOOTHS.map((b) => {
              const on = form.booths.includes(b);
              return (
                <button
                  key={b}
                  onClick={() => setForm({ ...form, booths: on ? form.booths.filter((x) => x !== b) : [...form.booths, b].sort() })}
                  className={cx("h-10 rounded-lg border-2 px-4 text-[13px] font-bold transition", on ? "border-navy-700 bg-navy-700 text-white" : "border-line-2 text-ink-2")}
                >
                  ブース{b}
                </button>
              );
            })}
            <button onClick={() => setForm({ ...form, booths: [...BOOTHS] })} className="h-10 px-2 text-xs font-bold text-navy-600 hover:underline">
              すべて選択
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="日付" className="sm:col-span-2">
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="開始">
            <Select value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })}>
              {hourOpts.slice(0, 24).map((h) => (
                <option key={h}>{h}</option>
              ))}
            </Select>
          </Field>
          <Field label="終了">
            <Select value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })}>
              {hourOpts.slice(1).map((h) => (
                <option key={h}>{h}</option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="1枠の長さ">
            <Select value={form.length} onChange={(e) => setForm({ ...form, length: Number(e.target.value) })}>
              <option value={60}>60分</option>
              <option value={120}>120分</option>
            </Select>
          </Field>
          <Field label="繰り返し">
            <Select value={form.repeat} onChange={(e) => setForm({ ...form, repeat: e.target.value as "none" | "weekly" })}>
              <option value="none">なし（この日のみ）</option>
              <option value="weekly">毎週 {WEEKDAYS[weekday(form.date)]}曜日</option>
            </Select>
          </Field>
          {form.repeat === "weekly" && (
            <Field label="繰り返し終了日">
              <Input type="date" value={form.until} onChange={(e) => setForm({ ...form, until: e.target.value })} />
            </Field>
          )}
        </div>

        <p className="rounded-lg bg-surface px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-3">
          既存の枠と時間が重なる場合はスキップされます。空いている時間帯への追加や、レッスン枠の定期作成にご利用ください。会員の予約受付は{settings.reserveDaysAhead}日先までです。
        </p>
      </div>
    </Modal>
  );
}

/* ---------------- maintenance block ---------------- */
function BlockModal({ open, date, onClose }: { open: boolean; date: string; onClose: () => void }) {
  const addBlock = useStore((s) => s.addBlock);
  const [form, setForm] = useState({ date, booths: [1, 2, 3, 4] as number[], start: "13:00", end: "15:00", note: "シミュレーター定期点検" });
  const [error, setError] = useState("");
  const [wasOpen, setWasOpen] = useState(false);
  if (open && !wasOpen) {
    setWasOpen(true);
    setForm((f) => ({ ...f, date }));
    setError("");
  }
  if (!open && wasOpen) setWasOpen(false);
  if (!open) return null;
  const hourOpts = Array.from({ length: 25 }, (_, i) => minToTime(i * 60));
  const startMin = timeToMin(form.start);
  const endMin = form.end === "24:00" ? 1440 : timeToMin(form.end);

  return (
    <Modal
      open
      onClose={onClose}
      title="メンテナンス設定（枠のブロック）"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            キャンセル
          </Button>
          <Button
            disabled={endMin <= startMin || form.booths.length === 0}
            onClick={() => {
              const res = addBlock(form.date, form.booths, startMin, endMin, form.note || "メンテナンス");
              if (!res.ok) {
                setError(`対象の時間帯に予約が${res.conflicts}件あります。予約をキャンセルしてから設定してください。`);
                return;
              }
              toast({ title: "メンテナンスを設定しました", desc: "対象の時間帯は会員アプリで予約できなくなります", tone: "success" });
              onClose();
            }}
          >
            <Wrench size={16} />
            ブロックを設定
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="日付">
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </Field>
        <div>
          <p className="mb-2 text-xs font-bold text-ink-2">対象ブース</p>
          <div className="flex flex-wrap gap-2">
            {BOOTHS.map((b) => {
              const on = form.booths.includes(b);
              return (
                <button
                  key={b}
                  onClick={() => setForm({ ...form, booths: on ? form.booths.filter((x) => x !== b) : [...form.booths, b].sort() })}
                  className={cx("h-10 rounded-lg border-2 px-4 text-[13px] font-bold transition", on ? "border-navy-700 bg-navy-700 text-white" : "border-line-2 text-ink-2")}
                >
                  ブース{b}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="開始">
            <Select value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })}>
              {hourOpts.slice(0, 24).map((h) => (
                <option key={h}>{h}</option>
              ))}
            </Select>
          </Field>
          <Field label="終了">
            <Select value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })}>
              {hourOpts.slice(1).map((h) => (
                <option key={h}>{h}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="理由・メモ（会員アプリにも表示）">
          <Input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        </Field>
        {error && <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700">{error}</p>}
      </div>
    </Modal>
  );
}
