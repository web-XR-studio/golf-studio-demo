"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Clock } from "lucide-react";
import { firstOfNextMonth, fmtDateLong, todayStr } from "@/lib/date";
import { cx, yen } from "@/lib/format";
import { useMe } from "@/lib/hooks";
import { daysLabel, timeBandLabel } from "@/lib/rules";
import { toast, useStore } from "@/lib/store";
import { Button, Notice } from "@/components/ui";
import { SubHeader } from "@/components/member/sub-header";

export default function PlanChangePage() {
  const router = useRouter();
  const { member, plan } = useMe();
  const plans = useStore((s) => s.plans);
  const requests = useStore((s) => s.requests);
  const submitRequest = useStore((s) => s.submitRequest);
  const withdrawRequest = useStore((s) => s.withdrawRequest);
  const [selected, setSelected] = useState<string | null>(null);
  if (!member || !plan) return null;

  const pending = requests.find((r) => r.memberId === member.id && r.status === "pending" && r.kind === "plan_change");
  const effective = firstOfNextMonth(todayStr());
  const disabled = member.status !== "active";

  return (
    <div>
      <SubHeader title="プラン変更の申請" desc={`変更後のプランは ${fmtDateLong(effective)} から適用され、翌月分の会費から新料金でお引き落としします。`} />
      <div className="space-y-3 px-4 pt-4">
        {pending && (
          <Notice
            tone="warn"
            icon={<Clock size={18} />}
            title="プラン変更を申請中です"
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  withdrawRequest(pending.id);
                  toast({ title: "申請を取り下げました", tone: "info" });
                }}
              >
                申請を取り下げる
              </Button>
            }
          >
            {plans.find((p) => p.id === pending.toPlanId)?.name}プランへの変更を店舗で確認しています。
          </Notice>
        )}
        {disabled && <Notice tone="error">現在のステータスではプラン変更を申請できません。</Notice>}

        {plans
          .filter((p) => p.active)
          .map((p) => {
            const current = p.id === plan.id;
            const active = selected === p.id;
            return (
              <button
                key={p.id}
                disabled={current || !!pending || disabled}
                onClick={() => setSelected(p.id)}
                className={cx(
                  "w-full rounded-2xl border-2 bg-white p-4 text-left transition disabled:cursor-default",
                  active ? "border-navy-700 shadow-card" : "border-transparent shadow-card",
                  current && "bg-surface",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-[15px] font-black">
                      {p.name}
                      {current && <span className="rounded-full bg-navy-700 px-2 py-0.5 text-[10px] font-bold text-white">現在のプラン</span>}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-3">{p.catch}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-en text-lg font-extrabold">{yen(p.monthlyFee)}</p>
                    <p className="text-[10px] text-ink-3">/月（税込）</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold text-ink-2">
                  <span className="rounded-full bg-mist px-2 py-0.5">{daysLabel(p.days)}</span>
                  <span className="rounded-full bg-mist px-2 py-0.5">{timeBandLabel(p)}</span>
                  <span className="rounded-full bg-mist px-2 py-0.5">同時予約{p.maxConcurrent}枠</span>
                  <span className="rounded-full bg-mist px-2 py-0.5">1日{p.maxPerDay}回</span>
                  {p.lessonPerMonth > 0 && <span className="rounded-full bg-sun-100 px-2 py-0.5 text-sun-700">レッスン月{p.lessonPerMonth}回</span>}
                </div>
                {active && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-navy-700">
                    <CircleCheck size={14} />
                    このプランに変更する
                  </p>
                )}
              </button>
            );
          })}

        <div className="pt-2">
          <Button
            size="lg"
            full
            disabled={!selected || !!pending || disabled}
            onClick={() => {
              if (!selected) return;
              submitRequest({ memberId: member.id, kind: "plan_change", toPlanId: selected, effectiveDate: effective });
              toast({ title: "プラン変更を申請しました", desc: "店舗での確認後、翌月1日から適用されます", tone: "success" });
              router.push("/member/mypage");
            }}
          >
            プラン変更を申請する
          </Button>
          <p className="mt-2 text-center text-[11px] text-ink-3">申請内容は店舗の管理画面に届き、承認後に自動で反映されます。</p>
        </div>
      </div>
    </div>
  );
}
