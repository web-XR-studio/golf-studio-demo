"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, ChevronRight, CircleCheck, DoorOpen, ListChecks, Lock, Receipt, RefreshCw, Table2, Users, Wrench } from "lucide-react";
import { addMonths, fmtDateTime, localDate, minToTime, monthKey, todayStr } from "@/lib/date";
import { cx, num, yen } from "@/lib/format";
import { useNow } from "@/lib/hooks";
import { useStore, toast } from "@/lib/store";
import { Badge, Button, Card, CardHeader, PayBadge } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";
import { ColumnChart, Meter, StatTile } from "@/components/admin/charts";

export default function Dashboard() {
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const payments = useStore((s) => s.payments);
  const reservations = useStore((s) => s.reservations);
  const slots = useStore((s) => s.slots);
  const requests = useStore((s) => s.requests);
  const logs = useStore((s) => s.logs);
  const retryCharge = useStore((s) => s.retryCharge);
  const now = useNow();
  const today = todayStr();
  const thisMonth = monthKey(today);
  const lastMonth = addMonths(thisMonth, -1);
  const [showTable, setShowTable] = useState(false);

  const stats = useMemo(() => {
    const current = members.filter((m) => m.status !== "withdrawn");
    const firstOfMonth = `${thisMonth}-01`;
    const lastMonthTotal = members.filter((m) => m.joinedAt < firstOfMonth && (!m.withdrawnAt || m.withdrawnAt >= firstOfMonth)).length;
    const newThisMonth = members.filter((m) => monthKey(m.joinedAt) === thisMonth).length;
    const sumMonth = (mk: string) => payments.filter((p) => p.status === "succeeded" && monthKey(localDate(p.at)) === mk).reduce((a, p) => a + p.amount, 0);
    const salesThis = sumMonth(thisMonth);
    const salesLast = sumMonth(lastMonth);
    const todays = reservations.filter((r) => r.date === today && r.status === "confirmed");
    const bookable = slots.filter((s) => s.date === today && s.type !== "block").length;
    const months = Array.from({ length: 6 }, (_, i) => addMonths(thisMonth, i - 5));
    const series = months.map((m) => ({ label: `${Number(m.slice(5))}月`, sub: `${m.slice(0, 4)}年${Number(m.slice(5))}月の売上`, value: sumMonth(m) }));
    return {
      total: current.length,
      delta: current.length - lastMonthTotal,
      newThisMonth,
      active: current.filter((m) => m.status === "active").length,
      suspended: current.filter((m) => m.status === "suspended").length,
      locked: current.filter((m) => m.status === "locked"),
      salesThis,
      salesLast,
      todays,
      occupancy: bookable ? Math.round((todays.length / bookable) * 100) : 0,
      series,
    };
  }, [members, payments, reservations, slots, thisMonth, lastMonth, today]);

  const planRows = plans.map((p) => {
    const ms = members.filter((m) => m.planId === p.id && m.status !== "withdrawn");
    return {
      plan: p,
      total: ms.length,
      active: ms.filter((m) => m.status === "active").length,
      suspended: ms.filter((m) => m.status === "suspended").length,
      locked: ms.filter((m) => m.status === "locked").length,
      mrr: ms.filter((m) => m.status !== "suspended").length * p.monthlyFee,
    };
  });
  const maxPlan = Math.max(...planRows.map((r) => r.total), 1);
  const pending = requests.filter((r) => r.status === "pending");
  const salesDelta = stats.salesLast ? Math.round(((stats.salesThis - stats.salesLast) / stats.salesLast) * 100) : 0;

  return (
    <div>
      <PageHeader
        title="ダッシュボード"
        desc="本日の稼働状況と、会員・売上の集計です。"
        actions={
          <Link href="/admin/schedule" className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy-700 px-4 text-sm font-bold text-white hover:bg-navy-800">
            <CalendarDays size={16} />
            予約カレンダーを開く
          </Link>
        }
      />

      {/* KPI */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile
          label="総会員数（退会除く）"
          value={num(stats.total)}
          unit="名"
          icon={<Users size={16} />}
          delta={{ text: `${stats.delta >= 0 ? "+" : ""}${stats.delta}名`, good: stats.delta >= 0 }}
          foot={`前月末比・今月入会 ${stats.newThisMonth}名`}
        />
        <StatTile
          label="今月の売上"
          value={yen(stats.salesThis)}
          icon={<Receipt size={16} />}
          delta={stats.salesLast ? { text: `${salesDelta >= 0 ? "+" : ""}${salesDelta}%`, good: salesDelta >= 0 } : null}
          foot={`前月 ${yen(stats.salesLast)}`}
        />
        <StatTile label="本日の予約" value={stats.todays.length} unit="件" icon={<CalendarDays size={16} />} foot={`打席稼働率 ${stats.occupancy}%`} />
        <StatTile
          label="未払いロック中"
          value={stats.locked.length}
          unit="名"
          icon={<Lock size={16} />}
          tone={stats.locked.length ? "critical" : "default"}
          foot={stats.locked.length ? `未回収 ${yen(stats.locked.reduce((a, m) => a + m.unpaidAmount, 0))}` : "未払いはありません"}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        {/* plan breakdown */}
        <Card>
          <CardHeader title="プラン別会員数" sub="どのプランに何名いるかの集計（退会者を除く）" icon={<Users size={16} />} action={<Link href="/admin/members" className="text-xs font-bold text-navy-700 hover:underline">会員一覧へ</Link>} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-[13px]">
              <thead>
                <tr className="border-b border-line-2 text-left text-[11px] text-ink-3">
                  <th className="px-5 py-2.5 font-bold">プラン</th>
                  <th className="w-[34%] px-2 py-2.5 font-bold">会員数</th>
                  <th className="px-2 py-2.5 text-right font-bold">有効</th>
                  <th className="px-2 py-2.5 text-right font-bold">休会</th>
                  <th className="px-2 py-2.5 text-right font-bold">未払い</th>
                  <th className="px-5 py-2.5 text-right font-bold">月額売上見込み</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-2">
                {planRows.map((r) => (
                  <tr key={r.plan.id} className="hover:bg-surface">
                    <td className="px-5 py-3">
                      <p className="font-bold">{r.plan.name}</p>
                      <p className="text-[11px] text-ink-3">{yen(r.plan.monthlyFee)}/月</p>
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-3">
                        <span className="tabular w-14 shrink-0 whitespace-nowrap text-right text-base font-bold">
                          {r.total}
                          <span className="text-[11px] font-normal text-ink-3">名</span>
                        </span>
                        <Meter value={r.total} max={maxPlan} />
                        <span className="tabular w-9 text-right text-[11px] text-ink-3">{stats.total ? Math.round((r.total / stats.total) * 100) : 0}%</span>
                      </div>
                    </td>
                    <td className="tabular px-2 py-3 text-right">{r.active}</td>
                    <td className="tabular px-2 py-3 text-right">{r.suspended || <span className="text-ink-4">0</span>}</td>
                    <td className="tabular px-2 py-3 text-right">{r.locked ? <span className="font-bold text-red-600">{r.locked}</span> : <span className="text-ink-4">0</span>}</td>
                    <td className="tabular px-5 py-3 text-right font-medium">{yen(r.mrr)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line bg-surface/60 font-bold">
                  <td className="px-5 py-3">合計</td>
                  <td className="tabular px-2 py-3">
                    <span className="inline-block w-14 text-right text-base">{stats.total}</span>
                    <span className="text-[11px] font-normal text-ink-3">名</span>
                  </td>
                  <td className="tabular px-2 py-3 text-right">{stats.active}</td>
                  <td className="tabular px-2 py-3 text-right">{stats.suspended}</td>
                  <td className="tabular px-2 py-3 text-right text-red-600">{stats.locked.length}</td>
                  <td className="tabular px-5 py-3 text-right">{yen(planRows.reduce((a, r) => a + r.mrr, 0))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>

        {/* sales chart */}
        <Card>
          <CardHeader
            title="月別売上推移"
            sub="決済完了分（入会時決済・月会費・再決済・休会費）"
            icon={<Receipt size={16} />}
            action={
              <button onClick={() => setShowTable(!showTable)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink-3 hover:bg-mist">
                <Table2 size={14} />
                {showTable ? "グラフ" : "表"}
              </button>
            }
          />
          <div className="px-5 pb-4 pt-5">
            {showTable ? (
              <table className="w-full text-[13px]">
                <tbody className="divide-y divide-line-2">
                  {stats.series.map((d) => (
                    <tr key={d.label}>
                      <td className="py-2 text-ink-2">{d.sub?.replace("の売上", "")}</td>
                      <td className="tabular py-2 text-right font-bold">{yen(d.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <ColumnChart data={stats.series} height={240} />
            )}
          </div>
        </Card>
      </div>

      {/* timeline */}
      <Card className="mt-6">
        <CardHeader
          title="本日の打席タイムライン"
          sub="4打席の予約状況（現在時刻を縦線で表示）"
          icon={<CalendarDays size={16} />}
          action={
            <Link href="/admin/schedule" className="inline-flex items-center gap-1 text-xs font-bold text-navy-700 hover:underline">
              枠の編集
              <ChevronRight size={14} />
            </Link>
          }
        />
        <Timeline now={now} />
      </Card>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        {/* locked */}
        <Card className="lg:col-span-1">
          <CardHeader title="未払いロック中の会員" sub="決済エラーで予約を停止中" icon={<Lock size={16} />} />
          {stats.locked.length === 0 ? (
            <p className="flex items-center gap-2 px-5 py-6 text-[13px] text-ink-3">
              <CircleCheck size={16} className="text-emerald-600" />
              未払いの会員はいません
            </p>
          ) : (
            <ul className="divide-y divide-line-2">
              {stats.locked.map((m) => (
                <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/members/${m.id}`} className="text-[13px] font-bold hover:text-navy-700 hover:underline">
                      {m.name}
                    </Link>
                    <div className="mt-1 flex items-center gap-2">
                      <PayBadge member={m} />
                      <span className="tabular text-xs font-bold text-red-700">{yen(m.unpaidAmount)}</span>
                    </div>
                  </div>
                  {m.cardReRegistered ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        const r = retryCharge(m.id);
                        toast({ title: r.ok ? "再決済が完了しました" : "再決済できませんでした", desc: r.message, tone: r.ok ? "success" : "error" });
                      }}
                    >
                      <RefreshCw size={13} />
                      再決済
                    </Button>
                  ) : (
                    <span className="text-[11px] text-ink-3">カード再登録待ち</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* requests */}
        <Card>
          <CardHeader title="未処理の申請" sub="プラン変更・休会・退会" icon={<ListChecks size={16} />} action={<Badge tone={pending.length ? "sun" : "gray"}>{pending.length}件</Badge>} />
          {pending.length === 0 ? (
            <p className="px-5 py-6 text-[13px] text-ink-3">未処理の申請はありません</p>
          ) : (
            <ul className="divide-y divide-line-2">
              {pending.slice(0, 4).map((r) => {
                const m = members.find((x) => x.id === r.memberId);
                return (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[13px]">
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{m?.name}</span>
                      <span className="text-[11px] text-ink-3">{fmtDateTime(r.createdAt)} 申請</span>
                    </span>
                    <Badge tone={r.kind === "withdraw" ? "red" : r.kind === "suspend" ? "amber" : "blue"}>
                      {r.kind === "plan_change" ? "プラン変更" : r.kind === "suspend" ? "休会" : r.kind === "withdraw" ? "退会" : "復帰"}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="border-t border-line-2 px-5 py-3">
            <Link href="/admin/requests" className="inline-flex items-center gap-1 text-xs font-bold text-navy-700 hover:underline">
              申請を確認する
              <ArrowRight size={13} />
            </Link>
          </div>
        </Card>

        {/* activity */}
        <Card>
          <CardHeader title="連携ログ（最新）" sub="決済Webhook・Akerun API" icon={<DoorOpen size={16} />} />
          <ul className="divide-y divide-line-2">
            {logs.slice(0, 6).map((l) => (
              <li key={l.id} className="flex gap-3 px-5 py-2.5">
                <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", l.source === "akerun" ? "bg-navy-500" : l.status >= 400 || l.summary.includes("failed") ? "bg-red-500" : "bg-emerald-500")} />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-xs leading-relaxed text-ink-2">{l.summary}</span>
                  <span className="text-[10px] text-ink-4">
                    {fmtDateTime(l.at)}・{l.source === "akerun" ? "Akerun" : l.source === "payment" ? "決済" : "システム"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line-2 px-5 py-3">
            <Link href="/admin/akerun" className="inline-flex items-center gap-1 text-xs font-bold text-navy-700 hover:underline">
              すべてのログ
              <ArrowRight size={13} />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Timeline({ now }: { now: Date }) {
  const today = todayStr();
  const reservations = useStore((s) => s.reservations);
  const slots = useStore((s) => s.slots);
  const members = useStore((s) => s.members);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pct = (m: number) => `${(m / 1440) * 100}%`;
  return (
    <div className="overflow-x-auto px-5 py-4">
      <div className="min-w-[760px]">
        <div className="relative ml-16 h-5">
          {Array.from({ length: 13 }, (_, i) => i * 2).map((h) => (
            <span key={h} className="tabular absolute -translate-x-1/2 text-[10px] text-ink-3" style={{ left: pct(h * 60) }}>
              {h}
            </span>
          ))}
        </div>
        <div className="space-y-2">
          {[1, 2, 3, 4].map((b) => {
            const rs = reservations.filter((r) => r.date === today && r.booth === b && r.status === "confirmed");
            const blocks = slots.filter((s) => s.date === today && s.booth === b && s.type === "block");
            const lessons = slots.filter((s) => s.date === today && s.booth === b && s.type === "lesson");
            return (
              <div key={b} className="flex items-center">
                <span className="w-16 shrink-0 text-xs font-bold text-ink-2">ブース{b}</span>
                <div className="relative h-10 flex-1 rounded-lg bg-surface">
                  {Array.from({ length: 23 }, (_, i) => i + 1).map((h) => (
                    <span key={h} className="absolute inset-y-0 w-px bg-white" style={{ left: pct(h * 60) }} />
                  ))}
                  {lessons.map((s) => (
                    <span key={s.id} className="absolute inset-y-1 rounded-md bg-sun-100" style={{ left: pct(s.start), width: pct(s.end - s.start) }} title={`${s.title}（${s.coach}）`} />
                  ))}
                  {blocks.map((s) => (
                    <span key={s.id} className="hatch absolute inset-y-1 grid place-items-center rounded-md bg-mist text-ink-3" style={{ left: pct(s.start), width: pct(s.end - s.start) }}>
                      <Wrench size={12} />
                    </span>
                  ))}
                  {rs.map((r) => {
                    const m = members.find((x) => x.id === r.memberId);
                    const past = r.end <= nowMin;
                    return (
                      <span
                        key={r.id}
                        className={cx(
                          "absolute inset-y-1 overflow-hidden rounded-md px-1 text-[10px] font-bold leading-8 text-white ring-2 ring-surface",
                          r.type === "lesson" ? "bg-sun-500" : past ? "bg-navy-300" : "bg-navy-700",
                        )}
                        style={{ left: pct(r.start), width: pct(r.end - r.start) }}
                        title={`${minToTime(r.start)}〜${minToTime(r.end)} ${m?.name ?? ""}`}
                      >
                        {m?.name.split(" ")[0]}
                      </span>
                    );
                  })}
                  <span className="absolute -inset-y-1 w-0.5 rounded bg-red-500" style={{ left: pct(nowMin) }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="ml-16 mt-3 flex flex-wrap gap-4 text-[11px] text-ink-3">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-navy-700" />
            フリー練習（予約）
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-sun-500" />
            レッスン（予約）
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-sun-100" />
            レッスン枠（空き）
          </span>
          <span className="flex items-center gap-1.5">
            <span className="hatch h-3 w-3 rounded bg-mist" />
            メンテナンス
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-0.5 bg-red-500" />
            現在時刻
          </span>
        </div>
      </div>
    </div>
  );
}
