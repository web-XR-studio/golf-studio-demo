"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarClock, CircleExclamationPoint, Download, Receipt, Search, Webhook } from "lucide-react";
import { addMonths, fmtDate, fmtDateTime, fmtMonth, localDate, monthKey, todayStr } from "@/lib/date";
import { downloadCSV } from "@/lib/csv";
import { cx, num, yen } from "@/lib/format";
import { nextBillingDate, planOf, useStore } from "@/lib/store";
import type { PaymentType } from "@/lib/types";
import { Badge, Button, Card, CardHeader, Select } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";
import { Meter, StatTile } from "@/components/admin/charts";

const TYPE_LABEL: Record<PaymentType, string> = { initial: "入会時決済", monthly: "月会費", retry: "未払い再決済", suspend_fee: "休会費" };

export default function PaymentsPage() {
  const payments = useStore((s) => s.payments);
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const settings = useStore((s) => s.settings);
  const logs = useStore((s) => s.logs);
  const thisMonth = monthKey(todayStr());
  const [month, setMonth] = useState(thisMonth);
  const [type, setType] = useState<"all" | PaymentType>("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(40);

  const months = Array.from({ length: 8 }, (_, i) => addMonths(thisMonth, -i));
  const inMonth = payments.filter((p) => monthKey(localDate(p.at)) === month);
  const ok = inMonth.filter((p) => p.status === "succeeded");
  const failed = inMonth.filter((p) => p.status === "failed");
  const sales = ok.reduce((a, p) => a + p.amount, 0);
  const unpaid = members.filter((m) => m.status === "locked").reduce((a, m) => a + m.unpaidAmount, 0);
  const byType = (Object.keys(TYPE_LABEL) as PaymentType[]).map((t) => {
    const items = ok.filter((p) => p.type === t);
    return { t, count: items.length, amount: items.reduce((a, p) => a + p.amount, 0) };
  });
  const maxType = Math.max(...byType.map((b) => b.amount), 1);

  const billable = members.filter((m) => m.status === "active" || m.status === "suspended" || m.status === "locked");
  const nextAmount = billable.reduce((a, m) => a + (m.status === "suspended" ? settings.suspendFee : planOf(plans, m.planId).monthlyFee), 0);
  const riskCards = billable.filter((m) => !m.card.valid).length;

  const nameOf = (id: string) => members.find((m) => m.id === id);
  const list = inMonth
    .filter((p) => type === "all" || p.type === type)
    .filter((p) => status === "all" || p.status === status)
    .filter((p) => {
      if (!q.trim()) return true;
      const m = nameOf(p.memberId);
      return !!m && [m.name, m.kana, m.memberNo].some((v) => v.includes(q.trim()));
    })
    .sort((a, b) => b.at.localeCompare(a.at));

  const exportCSV = () =>
    downloadCSV(`sales_${month}.csv`, [
      ["決済日時", "会員番号", "氏名", "区分", "内容", "金額（税込）", "結果", "取引ID"],
      ...list.map((p) => {
        const m = nameOf(p.memberId);
        return [fmtDateTime(p.at), m?.memberNo ?? "", m?.name ?? "", TYPE_LABEL[p.type], p.description, p.amount, p.status === "succeeded" ? "成功" : "失敗", p.txId];
      }),
    ]);

  const payLogs = logs.filter((l) => l.source === "payment").slice(0, 12);

  return (
    <div>
      <PageHeader
        title="決済・売上"
        desc="決済代行会社（直接契約）の決済結果をWebhookで自動反映しています。売上データはCSVで出力できます。"
        actions={
          <>
            <Select value={month} onChange={(e) => setMonth(e.target.value)} className="!h-10 w-auto min-w-36">
              {months.map((m) => (
                <option key={m} value={m}>
                  {fmtMonth(m)}
                </option>
              ))}
            </Select>
            <Button onClick={exportCSV}>
              <Download size={16} />
              売上CSVを出力
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label={`${fmtMonth(month)}の売上`} value={yen(sales)} icon={<Receipt size={16} />} foot={`決済成功 ${ok.length}件`} />
        <StatTile label="決済失敗" value={failed.length} unit="件" icon={<CircleExclamationPoint size={16} />} tone={failed.length ? "critical" : "default"} foot={failed.length ? `失敗額 ${yen(failed.reduce((a, p) => a + p.amount, 0))}` : "失敗はありません"} />
        <StatTile label="未回収額（現在）" value={yen(unpaid)} icon={<CircleExclamationPoint size={16} />} tone={unpaid ? "critical" : "default"} foot={`未払いロック ${members.filter((m) => m.status === "locked").length}名`} />
        <StatTile label={`次回の継続課金（${fmtDate(nextBillingDate())}）`} value={yen(nextAmount)} icon={<CalendarClock size={16} />} foot={`対象 ${billable.length}名・要注意カード ${riskCards}件`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader title="決済履歴" sub={`${fmtMonth(month)}・${list.length}件`} icon={<Receipt size={16} />} />
          <div className="flex flex-wrap items-center gap-2 border-b border-line-2 px-4 py-3">
            <Select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="!h-9 w-auto min-w-36">
              <option value="all">すべての区分</option>
              {(Object.keys(TYPE_LABEL) as PaymentType[]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="!h-9 w-auto min-w-28">
              <option value="all">すべての結果</option>
              <option value="succeeded">成功</option>
              <option value="failed">失敗</option>
            </Select>
            <div className="relative ml-auto min-w-[200px]">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="会員名・会員番号" className="h-9 w-full rounded-lg border border-line pl-8 pr-3 text-sm outline-none focus:border-navy-500" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-[13px]">
              <thead>
                <tr className="border-b border-line-2 bg-surface/60 text-left text-[11px] text-ink-3">
                  <th className="px-4 py-2.5 font-bold">日時</th>
                  <th className="px-3 py-2.5 font-bold">会員</th>
                  <th className="px-3 py-2.5 font-bold">区分</th>
                  <th className="px-3 py-2.5 font-bold">内容</th>
                  <th className="px-3 py-2.5 text-right font-bold">金額</th>
                  <th className="px-4 py-2.5 font-bold">結果</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-2">
                {list.slice(0, limit).map((p) => {
                  const m = nameOf(p.memberId);
                  return (
                    <tr key={p.id} className={cx("hover:bg-surface/70", p.status === "failed" && "bg-red-50/40")}>
                      <td className="tabular px-4 py-2.5 text-xs">{fmtDateTime(p.at)}</td>
                      <td className="px-3 py-2.5">
                        {m ? (
                          <Link href={`/admin/members/${m.id}`} className="font-bold hover:text-navy-700 hover:underline">
                            {m.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge tone={p.type === "initial" ? "sun" : p.type === "retry" ? "amber" : p.type === "suspend_fee" ? "gray" : "blue"}>{TYPE_LABEL[p.type]}</Badge>
                      </td>
                      <td className="max-w-[240px] truncate px-3 py-2.5 text-ink-2">{p.description}</td>
                      <td className="tabular px-3 py-2.5 text-right font-bold">{yen(p.amount)}</td>
                      <td className="px-4 py-2.5">{p.status === "failed" ? <Badge tone="red">失敗</Badge> : <Badge tone="green">成功</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {list.length > limit && (
            <div className="border-t border-line-2 p-3 text-center">
              <button onClick={() => setLimit(limit + 40)} className="text-xs font-bold text-navy-700 hover:underline">
                さらに表示（残り{list.length - limit}件）
              </button>
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="区分別の売上" sub={fmtMonth(month)} />
            <ul className="space-y-3.5 px-5 py-4">
              {byType.map((b) => (
                <li key={b.t}>
                  <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
                    <span className="font-bold">{TYPE_LABEL[b.t]}</span>
                    <span>
                      <span className="tabular font-bold">{yen(b.amount)}</span>
                      <span className="ml-1.5 text-[11px] text-ink-3">{num(b.count)}件</span>
                    </span>
                  </div>
                  <Meter value={b.amount} max={maxType} />
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Webhook受信ログ" sub="決済結果を自動で会員情報に反映" icon={<Webhook size={16} />} />
            <ul className="max-h-[420px] divide-y divide-line-2 overflow-y-auto">
              {payLogs.map((l) => (
                <li key={l.id} className="px-5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cx("font-en rounded px-1.5 text-[10px] font-bold", l.status >= 400 || l.summary.includes("failed") ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700")}>{l.status}</span>
                    <span className="font-en truncate text-[11px] text-ink-3">
                      {l.method} {l.endpoint}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">{l.summary}</p>
                  <p className="text-[10px] text-ink-4">{fmtDateTime(l.at)}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
