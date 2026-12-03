"use client";

import Link from "next/link";
import { useState } from "react";
import { ClipboardList, Download, Search } from "lucide-react";
import { addDays, fmtDate, fmtDateTime, minToTime, todayStr } from "@/lib/date";
import { downloadCSV } from "@/lib/csv";
import { useNow } from "@/lib/hooks";
import { isFutureRes, keyState, KEY_STATE_LABEL } from "@/lib/rules";
import { planOf, toast, useStore } from "@/lib/store";
import { Badge, Button, EmptyState, Input, Modal, Segmented, Select, useCloseOnHide } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";
import type { Reservation } from "@/lib/types";

export default function AdminReservationsPage() {
  const reservations = useStore((s) => s.reservations);
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const keys = useStore((s) => s.keys);
  const cancelReservation = useStore((s) => s.cancelReservation);
  const now = useNow();
  const today = todayStr();
  const [range, setRange] = useState<"today" | "week" | "past" | "custom">("today");
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, 6));
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [target, setTarget] = useState<Reservation | null>(null);
  useCloseOnHide(() => setTarget(null));

  const [f, t] =
    range === "today" ? [today, today] : range === "week" ? [today, addDays(today, 6)] : range === "past" ? [addDays(today, -14), addDays(today, -1)] : [from, to];

  const list = reservations
    .filter((r) => r.date >= f && r.date <= t)
    .filter((r) => type === "all" || r.type === type)
    .filter((r) => status === "all" || r.status === status)
    .filter((r) => {
      if (!q.trim()) return true;
      const m = members.find((x) => x.id === r.memberId);
      return !!m && [m.name, m.kana, m.memberNo].some((v) => v.includes(q.trim()));
    })
    .sort((a, b) => (a.date + String(a.start).padStart(4, "0") + a.booth).localeCompare(b.date + String(b.start).padStart(4, "0") + b.booth));

  const confirmed = list.filter((r) => r.status === "confirmed").length;

  const exportCSV = () =>
    downloadCSV(`reservations_${f}_${t}.csv`, [
      ["予約日", "開始", "終了", "ブース", "種別", "会員番号", "氏名", "プラン", "状態", "予約日時"],
      ...list.map((r) => {
        const m = members.find((x) => x.id === r.memberId);
        return [r.date, minToTime(r.start), minToTime(r.end), r.booth, r.type === "lesson" ? "レッスン" : "フリー練習", m?.memberNo ?? "", m?.name ?? "", m ? planOf(plans, m.planId).name : "", r.status === "cancelled" ? "キャンセル" : "確定", fmtDateTime(r.createdAt)];
      }),
    ]);

  return (
    <div>
      <PageHeader
        title="予約一覧"
        desc="期間・種別で予約を絞り込み、店舗側でのキャンセルやCSV出力ができます。"
        actions={
          <Button variant="outline" onClick={exportCSV}>
            <Download size={16} />
            CSV出力
          </Button>
        }
      />
      <div className="rounded-xl bg-white shadow-card">
        <div className="flex flex-wrap items-center gap-2 border-b border-line-2 p-3">
          <Segmented
            size="sm"
            value={range}
            onChange={setRange}
            options={[
              { value: "today", label: "今日" },
              { value: "week", label: "今後7日間" },
              { value: "past", label: "過去14日間" },
              { value: "custom", label: "期間指定" },
            ]}
          />
          {range === "custom" && (
            <div className="flex items-center gap-1.5">
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="!h-9 w-auto" />
              <span className="text-ink-3">〜</span>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="!h-9 w-auto" />
            </div>
          )}
          <Select value={type} onChange={(e) => setType(e.target.value)} className="!h-9 w-auto min-w-32">
            <option value="all">すべての種別</option>
            <option value="free">フリー練習</option>
            <option value="lesson">レッスン</option>
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="!h-9 w-auto min-w-28">
            <option value="all">すべての状態</option>
            <option value="confirmed">確定</option>
            <option value="cancelled">キャンセル</option>
          </Select>
          <div className="relative ml-auto min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="会員名・会員番号" className="h-9 w-full rounded-lg border border-line pl-8 pr-3 text-sm outline-none focus:border-navy-500" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-[13px]">
            <thead>
              <tr className="border-b border-line-2 bg-surface/60 text-left text-[11px] text-ink-3">
                <th className="px-4 py-2.5 font-bold">日時</th>
                <th className="px-3 py-2.5 font-bold">ブース</th>
                <th className="px-3 py-2.5 font-bold">種別</th>
                <th className="px-3 py-2.5 font-bold">会員</th>
                <th className="px-3 py-2.5 font-bold">プラン</th>
                <th className="px-3 py-2.5 font-bold">入室キー</th>
                <th className="px-3 py-2.5 font-bold">状態</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line-2">
              {list.map((r) => {
                const m = members.find((x) => x.id === r.memberId);
                const k = keys.find((x) => x.id === r.keyId);
                const future = r.status === "confirmed" && isFutureRes(r, now);
                return (
                  <tr key={r.id} className="hover:bg-surface/70">
                    <td className="tabular px-4 py-2.5">
                      <span className="font-bold">{fmtDate(r.date)}</span> {minToTime(r.start)}〜{minToTime(r.end)}
                    </td>
                    <td className="px-3 py-2.5">ブース{r.booth}</td>
                    <td className="px-3 py-2.5">
                      <Badge tone={r.type === "lesson" ? "sun" : "blue"}>{r.type === "lesson" ? "レッスン" : "フリー練習"}</Badge>
                    </td>
                    <td className="px-3 py-2.5">
                      {m ? (
                        <Link href={`/admin/members/${m.id}`} className="font-bold hover:text-navy-700 hover:underline">
                          {m.name}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-ink-2">{m ? planOf(plans, m.planId).name : "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-ink-2">{k ? KEY_STATE_LABEL[keyState(k, now)] : "—"}</td>
                    <td className="px-3 py-2.5">{r.status === "cancelled" ? <Badge tone="gray">キャンセル</Badge> : future ? <Badge tone="blue">確定</Badge> : <Badge tone="green">利用済</Badge>}</td>
                    <td className="px-4 py-2.5 text-right">
                      {future && (
                        <button onClick={() => setTarget(r)} className="text-xs font-bold text-red-600 hover:underline">
                          キャンセル
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <EmptyState icon={<ClipboardList size={22} />} title="該当する予約はありません" />}
        </div>
        <div className="border-t border-line-2 px-4 py-3 text-xs text-ink-3">
          {list.length}件（確定 {confirmed}件・キャンセル {list.length - confirmed}件）
        </div>
      </div>

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title="予約のキャンセル（店舗）"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setTarget(null)}>
              やめる
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (target) cancelReservation(target.id, "admin");
                toast({ title: "予約をキャンセルしました", desc: "入室キーを削除し、会員にLINEで通知しました", tone: "success" });
                setTarget(null);
              }}
            >
              キャンセルする
            </Button>
          </>
        }
      >
        {target && (
          <p className="text-[13px] leading-relaxed text-ink-2">
            {members.find((x) => x.id === target.memberId)?.name}さんの {fmtDate(target.date)} {minToTime(target.start)}〜 ブース{target.booth} の予約をキャンセルします。発行済みの入室キーは自動で削除されます。
          </p>
        )}
      </Modal>
    </div>
  );
}
