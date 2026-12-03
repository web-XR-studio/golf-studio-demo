"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronRight, Download, FileUp, MessageCircle, Search, Users } from "lucide-react";
import { fmtDate, slotDate, todayStr } from "@/lib/date";
import { downloadCSV } from "@/lib/csv";
import { cx, yen } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/rules";
import { planOf, useStore } from "@/lib/store";
import type { MemberStatus } from "@/lib/types";
import { buttonClass, EmptyState, PayBadge, Select, StatusBadge } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";

type Filter = "all" | MemberStatus;

export default function MembersPage() {
  const router = useRouter();
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const reservations = useStore((s) => s.reservations);
  const [filter, setFilter] = useState<Filter>("all");
  const [plan, setPlan] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"no" | "joined" | "name">("no");

  const lastVisit = useMemo(() => {
    const map = new Map<string, string>();
    const now = new Date();
    for (const r of reservations) {
      if (r.status !== "confirmed" || slotDate(r.date, r.start) > now) continue;
      const cur = map.get(r.memberId);
      if (!cur || r.date > cur) map.set(r.memberId, r.date);
    }
    return map;
  }, [reservations]);

  const counts = {
    all: members.length,
    active: members.filter((m) => m.status === "active").length,
    suspended: members.filter((m) => m.status === "suspended").length,
    locked: members.filter((m) => m.status === "locked").length,
    withdrawn: members.filter((m) => m.status === "withdrawn").length,
  };

  const list = members
    .filter((m) => filter === "all" || m.status === filter)
    .filter((m) => plan === "all" || m.planId === plan)
    .filter((m) => {
      const k = q.trim().toLowerCase();
      if (!k) return true;
      return [m.name, m.kana, m.email, m.memberNo, m.phone].some((v) => v.toLowerCase().includes(k));
    })
    .sort((a, b) => (sort === "joined" ? b.joinedAt.localeCompare(a.joinedAt) : sort === "name" ? a.kana.localeCompare(b.kana, "ja") : a.memberNo.localeCompare(b.memberNo)));

  const exportCSV = () => {
    downloadCSV(`members_${todayStr()}.csv`, [
      ["会員番号", "氏名", "ふりがな", "メールアドレス", "電話番号", "プラン", "ステータス", "未払い金額", "入会日", "LINE連携"],
      ...list.map((m) => [m.memberNo, m.name, m.kana, m.email, m.phone, planOf(plans, m.planId).name, STATUS_LABEL[m.status], m.unpaidAmount, m.joinedAt, m.lineLinked ? "済" : "未"]),
    ]);
  };

  const tabs: { v: Filter; label: string; tone?: string }[] = [
    { v: "all", label: "すべて" },
    { v: "active", label: "有効" },
    { v: "suspended", label: "休会中" },
    { v: "locked", label: "未払いロック中", tone: "text-red-600" },
    { v: "withdrawn", label: "退会" },
  ];

  return (
    <div>
      <PageHeader
        title="会員管理"
        desc="会員の一覧・ステータス・決済状況を確認できます。行をクリックすると詳細が開きます。"
        actions={
          <>
            <Link href="/admin/import" className={buttonClass("outline")}>
              <FileUp size={16} />
              CSVインポート
            </Link>
            <button onClick={exportCSV} className={buttonClass("outline")}>
              <Download size={16} />
              CSV出力
            </button>
          </>
        }
      />

      <div className="rounded-xl bg-white shadow-card">
        <div className="flex flex-wrap gap-1 border-b border-line-2 px-3 pt-2">
          {tabs.map((t) => (
            <button
              key={t.v}
              onClick={() => setFilter(t.v)}
              className={cx(
                "relative flex items-center gap-1.5 px-3 pb-2.5 pt-2 text-[13px] font-bold transition",
                filter === t.v ? "text-navy-700" : "text-ink-3 hover:text-ink",
                t.tone && filter !== t.v && t.tone,
              )}
            >
              {t.label}
              <span className={cx("tabular rounded-full px-1.5 text-[10px] leading-4", filter === t.v ? "bg-navy-700 text-white" : "bg-mist")}>{counts[t.v]}</span>
              {filter === t.v && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-navy-700" />}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-4" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="氏名・ふりがな・会員番号・メール・電話で検索"
              className="h-10 w-full rounded-lg border border-line pl-9 pr-3 text-sm outline-none focus:border-navy-500 focus:ring-3 focus:ring-navy-100"
            />
          </div>
          <Select value={plan} onChange={(e) => setPlan(e.target.value)} className="!h-10 w-auto min-w-40">
            <option value="all">すべてのプラン</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="!h-10 w-auto min-w-36">
            <option value="no">会員番号順</option>
            <option value="joined">入会日が新しい順</option>
            <option value="name">ふりがな順</option>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-[13px]">
            <thead>
              <tr className="border-y border-line-2 bg-surface/60 text-left text-[11px] text-ink-3">
                <th className="px-4 py-2.5 font-bold">会員番号</th>
                <th className="px-3 py-2.5 font-bold">氏名</th>
                <th className="px-3 py-2.5 font-bold">プラン</th>
                <th className="px-3 py-2.5 font-bold">ステータス</th>
                <th className="px-3 py-2.5 font-bold">決済状況</th>
                <th className="px-3 py-2.5 text-right font-bold">未払い</th>
                <th className="px-3 py-2.5 font-bold">入会日</th>
                <th className="px-3 py-2.5 font-bold">最終来店</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line-2">
              {list.map((m) => (
                <tr key={m.id} onClick={() => router.push(`/admin/members/${m.id}`)} className="cursor-pointer transition hover:bg-navy-50/50">
                  <td className="font-en px-4 py-3 text-xs text-ink-2">{m.memberNo}</td>
                  <td className="px-3 py-3">
                    <p className="flex items-center gap-1.5 font-bold">
                      {m.name}
                      {m.lineLinked && <MessageCircle size={12} className="text-[#06C755]" fill="currentColor" />}
                      {m.source === "import" && <span className="rounded bg-mist px-1 text-[9px] text-ink-3">移行</span>}
                    </p>
                    <p className="text-[11px] text-ink-3">{m.kana}</p>
                  </td>
                  <td className="px-3 py-3">{planOf(plans, m.planId).name}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={m.status} />
                  </td>
                  <td className="px-3 py-3">
                    <PayBadge member={m} />
                  </td>
                  <td className="tabular px-3 py-3 text-right">{m.unpaidAmount ? <span className="font-bold text-red-600">{yen(m.unpaidAmount)}</span> : <span className="text-ink-4">—</span>}</td>
                  <td className="tabular px-3 py-3 text-xs text-ink-2">{fmtDate(m.joinedAt, true)}</td>
                  <td className="tabular px-3 py-3 text-xs text-ink-2">{lastVisit.get(m.id) ? fmtDate(lastVisit.get(m.id)!) : <span className="text-ink-4">—</span>}</td>
                  <td className="pr-3 text-ink-4">
                    <ChevronRight size={16} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <EmptyState icon={<Users size={22} />} title="該当する会員がいません" desc="検索条件を変更してください" />}
        </div>
        <div className="border-t border-line-2 px-4 py-3 text-xs text-ink-3">
          {list.length}件を表示（全{members.length}件）
        </div>
      </div>
    </div>
  );
}
