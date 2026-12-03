"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, CirclePause, ListChecks, SlidersHorizontal, UserMinus, X } from "lucide-react";
import { fmtDateLong, fmtDateTime } from "@/lib/date";
import { cx, yen } from "@/lib/format";
import { planOf, toast, useStore } from "@/lib/store";
import type { RequestKind } from "@/lib/types";
import { Badge, Button, EmptyState, Segmented, StatusBadge } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";

const KIND: Record<RequestKind, { label: string; icon: typeof ListChecks; tone: "blue" | "amber" | "red" | "green" }> = {
  plan_change: { label: "プラン変更", icon: SlidersHorizontal, tone: "blue" },
  suspend: { label: "休会", icon: CirclePause, tone: "amber" },
  withdraw: { label: "退会", icon: UserMinus, tone: "red" },
  resume: { label: "休会からの復帰", icon: ArrowRight, tone: "green" },
};

export default function RequestsPage() {
  const requests = useStore((s) => s.requests);
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const settings = useStore((s) => s.settings);
  const processRequest = useStore((s) => s.processRequest);
  const [tab, setTab] = useState<"pending" | "done">("pending");

  const pending = requests.filter((r) => r.status === "pending");
  const done = requests.filter((r) => r.status !== "pending").sort((a, b) => (b.processedAt ?? "").localeCompare(a.processedAt ?? ""));
  const list = tab === "pending" ? pending : done;

  return (
    <div>
      <PageHeader title="申請・承認" desc="会員アプリから届いたプラン変更・休会・退会の申請を確認し、承認すると自動で反映されます。" />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "pending", label: "未処理", count: pending.length },
          { value: "done", label: "処理済み", count: done.length },
        ]}
      />
      <div className="mt-4 space-y-3">
        {list.length === 0 && (
          <div className="rounded-xl bg-white shadow-card">
            <EmptyState icon={<ListChecks size={22} />} title={tab === "pending" ? "未処理の申請はありません" : "処理済みの申請はありません"} />
          </div>
        )}
        {list.map((r) => {
          const m = members.find((x) => x.id === r.memberId);
          if (!m) return null;
          const k = KIND[r.kind];
          const from = planOf(plans, m.planId);
          const to = r.toPlanId ? planOf(plans, r.toPlanId) : null;
          return (
            <div key={r.id} className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-card md:flex-row md:items-center">
              <span
                className={cx(
                  "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                  k.tone === "blue" ? "bg-navy-50 text-navy-700" : k.tone === "amber" ? "bg-amber-50 text-amber-700" : k.tone === "red" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700",
                )}
              >
                <k.icon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={k.tone}>{k.label}</Badge>
                  <Link href={`/admin/members/${m.id}`} className="text-[15px] font-bold hover:text-navy-700 hover:underline">
                    {m.name}
                  </Link>
                  <span className="font-en text-xs text-ink-3">{m.memberNo}</span>
                  <StatusBadge status={m.status} />
                </div>
                <p className="mt-1.5 text-[13px] text-ink-2">
                  {r.kind === "plan_change" && to && (
                    <>
                      {from.name}（{yen(from.monthlyFee)}）<ArrowRight size={13} className="mx-1 inline" />
                      <b>{to.name}（{yen(to.monthlyFee)}）</b>・{fmtDateLong(r.effectiveDate)}から適用
                    </>
                  )}
                  {r.kind === "suspend" && (
                    <>
                      {fmtDateLong(r.effectiveDate)}から<b>{r.months ?? 1}か月間</b>休会（休会費 {yen(settings.suspendFee)}/月）
                    </>
                  )}
                  {r.kind === "withdraw" && (
                    <>
                      <b>{fmtDateLong(r.effectiveDate)}</b>付で退会（以降の予約は自動キャンセル・継続課金停止）
                    </>
                  )}
                </p>
                <p className="mt-1 text-xs text-ink-3">
                  申請 {fmtDateTime(r.createdAt)}
                  {r.reason && `・理由：${r.reason}`}
                  {r.processedAt && `・処理 ${fmtDateTime(r.processedAt)}`}
                </p>
              </div>
              {r.status === "pending" ? (
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      processRequest(r.id, false);
                      toast({ title: "申請を却下しました", desc: "会員に通知しました", tone: "info" });
                    }}
                  >
                    <X size={16} />
                    却下
                  </Button>
                  <Button
                    onClick={() => {
                      processRequest(r.id, true);
                      toast({ title: `${k.label}を承認しました`, desc: "会員情報と継続課金に自動反映しました", tone: "success" });
                    }}
                  >
                    <Check size={16} />
                    承認する
                  </Button>
                </div>
              ) : (
                <Badge tone={r.status === "approved" ? "green" : "gray"} className="shrink-0">
                  {r.status === "approved" ? "承認済み" : "却下"}
                </Badge>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
