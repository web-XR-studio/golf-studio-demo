"use client";

import { useState } from "react";
import { KeyRound, Save, Settings2, SlidersHorizontal, Users } from "lucide-react";
import { minToTime, timeToMin, WEEKDAYS } from "@/lib/date";
import { cx, yen } from "@/lib/format";
import { daysLabel, timeBandLabel } from "@/lib/rules";
import { toast, useStore } from "@/lib/store";
import type { Plan, Settings } from "@/lib/types";
import { Button, Card, CardHeader, Field, Input, Select, Toggle } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";

const HOUR_OPTS = Array.from({ length: 25 }, (_, i) => minToTime(i * 60));

export default function PlansPage() {
  const plans = useStore((s) => s.plans);
  const members = useStore((s) => s.members);
  const settings = useStore((s) => s.settings);
  return (
    <div>
      <PageHeader title="プラン・予約ルール" desc="プランごとの料金と予約制限（同時予約枠数・1日の利用回数・利用可能な曜日／時間帯）を設定します。変更は会員アプリに即時反映されます。" />
      <div className="grid gap-6 xl:grid-cols-2">
        {plans.map((p) => (
          <PlanCard key={`${p.id}:${JSON.stringify(p)}`} plan={p} count={members.filter((m) => m.planId === p.id && m.status !== "withdrawn").length} />
        ))}
      </div>
      <SettingsCard key={JSON.stringify(settings)} />
    </div>
  );
}

function PlanCard({ plan, count }: { plan: Plan; count: number }) {
  const updatePlan = useStore((s) => s.updatePlan);
  const [draft, setDraft] = useState(plan);
  const dirty = JSON.stringify(draft) !== JSON.stringify(plan);
  const set = <K extends keyof Plan>(k: K, v: Plan[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            {plan.name}プラン
            <span className="flex items-center gap-1 rounded-full bg-mist px-2 py-0.5 text-[11px] font-bold text-ink-2">
              <Users size={11} />
              {count}名
            </span>
          </span>
        }
        sub={`${yen(plan.monthlyFee)}/月・${daysLabel(plan.days)}・${timeBandLabel(plan)}`}
        icon={<SlidersHorizontal size={16} />}
        action={
          <label className="flex items-center gap-2 text-xs font-bold text-ink-2">
            新規受付
            <Toggle checked={draft.active} onChange={(v) => set("active", v)} label="新規受付" />
          </label>
        }
      />
      <div className="space-y-4 px-5 py-4">
        <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
          <Field label="プラン名">
            <Input value={draft.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="月額（税込）">
            <Input type="number" value={draft.monthlyFee} onChange={(e) => set("monthlyFee", Number(e.target.value))} />
          </Field>
        </div>
        <Field label="キャッチコピー（会員アプリに表示）">
          <Input value={draft.catch} onChange={(e) => set("catch", e.target.value)} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="同時予約枠数" hint="未来の予約の上限">
            <Select value={draft.maxConcurrent} onChange={(e) => set("maxConcurrent", Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}枠
                </option>
              ))}
            </Select>
          </Field>
          <Field label="1日の利用回数" hint="同じ日の予約数">
            <Select value={draft.maxPerDay} onChange={(e) => set("maxPerDay", Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}回
                </option>
              ))}
            </Select>
          </Field>
          <Field label="レッスン／月" hint="0で予約不可">
            <Select value={draft.lessonPerMonth} onChange={(e) => set("lessonPerMonth", Number(e.target.value))}>
              {[0, 1, 2, 4, 8].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "不可" : `${n}回`}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-bold text-ink-2">利用可能な曜日</p>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const on = draft.days.includes(d);
              return (
                <button
                  key={d}
                  onClick={() => set("days", on ? draft.days.filter((x) => x !== d) : [...draft.days, d])}
                  className={cx(
                    "grid h-10 w-10 place-items-center rounded-lg border-2 text-[13px] font-bold transition",
                    on ? "border-navy-700 bg-navy-700 text-white" : "border-line-2 text-ink-3",
                    !on && d === 0 && "text-red-400",
                    !on && d === 6 && "text-navy-400",
                  )}
                >
                  {WEEKDAYS[d]}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="利用可能時間（開始）">
            <Select value={minToTime(draft.timeFrom)} onChange={(e) => set("timeFrom", timeToMin(e.target.value))}>
              {HOUR_OPTS.slice(0, 24).map((h) => (
                <option key={h}>{h}</option>
              ))}
            </Select>
          </Field>
          <Field label="利用可能時間（終了）">
            <Select value={draft.timeTo === 1440 ? "24:00" : minToTime(draft.timeTo)} onChange={(e) => set("timeTo", e.target.value === "24:00" ? 1440 : timeToMin(e.target.value))}>
              {HOUR_OPTS.slice(1).map((h) => (
                <option key={h}>{h}</option>
              ))}
            </Select>
          </Field>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-line-2 px-5 py-3">
        {dirty && (
          <Button variant="ghost" size="sm" onClick={() => setDraft(plan)}>
            元に戻す
          </Button>
        )}
        <Button
          size="sm"
          disabled={!dirty || draft.days.length === 0 || draft.timeTo <= draft.timeFrom}
          onClick={() => {
            updatePlan(plan.id, draft);
            toast({ title: `${draft.name}プランを保存しました`, desc: "会員アプリの予約制限に即時反映されます", tone: "success" });
          }}
        >
          <Save size={14} />
          保存
        </Button>
      </div>
    </Card>
  );
}

function SettingsCard() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const [draft, setDraft] = useState(settings);
  const dirty = JSON.stringify(draft) !== JSON.stringify(settings);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <Card className="mt-6">
      <CardHeader title="料金・予約・入室の共通設定" icon={<Settings2 size={16} />} />
      <div className="grid gap-6 px-5 py-5 lg:grid-cols-3">
        <div className="space-y-3">
          <p className="text-[13px] font-bold">入会時・休会時の料金</p>
          <Field label="入会金（税込）">
            <Input type="number" value={draft.admissionFee} onChange={(e) => set("admissionFee", Number(e.target.value))} />
          </Field>
          <Field label="事務手数料（税込）">
            <Input type="number" value={draft.adminFee} onChange={(e) => set("adminFee", Number(e.target.value))} />
          </Field>
          <Field label="休会費（月額・税込）">
            <Input type="number" value={draft.suspendFee} onChange={(e) => set("suspendFee", Number(e.target.value))} />
          </Field>
        </div>
        <div className="space-y-3">
          <p className="text-[13px] font-bold">予約ルール</p>
          <Field label="予約受付期間">
            <Select value={draft.reserveDaysAhead} onChange={(e) => set("reserveDaysAhead", Number(e.target.value))}>
              {[7, 14, 21, 28].map((n) => (
                <option key={n} value={n}>
                  {n}日先まで
                </option>
              ))}
            </Select>
          </Field>
          <Field label="キャンセル・変更の期限">
            <Select value={draft.cancelDeadlineMin} onChange={(e) => set("cancelDeadlineMin", Number(e.target.value))}>
              {[0, 30, 60, 120, 1440].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "開始時刻まで" : n === 1440 ? "前日の同時刻まで" : `開始${n}分前まで`}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="space-y-3">
          <p className="flex items-center gap-1.5 text-[13px] font-bold">
            <KeyRound size={14} />
            入室キー（Akerun）
          </p>
          <Field label="キーの有効開始">
            <Select value={draft.keyBeforeMin} onChange={(e) => set("keyBeforeMin", Number(e.target.value))}>
              {[0, 5, 10, 15, 30].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "予約開始時刻から" : `予約開始の${n}分前から`}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="キーの有効終了">
            <Select value={draft.keyAfterMin} onChange={(e) => set("keyAfterMin", Number(e.target.value))}>
              {[0, 5, 10, 15].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "予約終了時刻まで" : `予約終了の${n}分後まで`}
                </option>
              ))}
            </Select>
          </Field>
          <label className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3.5 py-3">
            <span className="text-xs">
              <span className="block font-bold">未払いロック時に入室キーを停止</span>
              <span className="text-ink-3">再決済の完了で自動再発行</span>
            </span>
            <Toggle checked={draft.lockRevokesKeys} onChange={(v) => set("lockRevokesKeys", v)} label="未払いロック時に入室キーを停止" />
          </label>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-line-2 px-5 py-3">
        {dirty && (
          <Button variant="ghost" size="sm" onClick={() => setDraft(settings)}>
            元に戻す
          </Button>
        )}
        <Button
          size="sm"
          disabled={!dirty}
          onClick={() => {
            updateSettings(draft);
            toast({ title: "共通設定を保存しました", tone: "success" });
          }}
        >
          <Save size={14} />
          保存
        </Button>
      </div>
    </Card>
  );
}
