"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { addMonths, firstOfNextMonth, fmtDateLong, fmtMonth, monthKey, todayStr } from "@/lib/date";
import { cx, yen } from "@/lib/format";
import { useMe } from "@/lib/hooks";
import { toast, useStore } from "@/lib/store";
import { Button, Field, Notice, Textarea } from "@/components/ui";
import { SubHeader } from "@/components/member/sub-header";

export default function SuspendPage() {
  const router = useRouter();
  const { member, plan } = useMe();
  const settings = useStore((s) => s.settings);
  const requests = useStore((s) => s.requests);
  const submitRequest = useStore((s) => s.submitRequest);
  const [months, setMonths] = useState(1);
  const [reason, setReason] = useState("");
  if (!member || !plan) return null;

  const start = firstOfNextMonth(todayStr());
  const startMonth = monthKey(start);
  const endMonth = addMonths(startMonth, months - 1);
  const pending = requests.find((r) => r.memberId === member.id && r.status === "pending" && r.kind === "suspend");
  const disabled = member.status !== "active" || !!pending;

  return (
    <div>
      <SubHeader title="休会の申請" desc="お仕事やお怪我などで一時的にご利用できない期間は、会員資格を保持したまま休会できます。" />
      <div className="space-y-4 px-4 pt-4">
        {pending && (
          <Notice tone="warn" icon={<Clock size={18} />} title="休会を申請中です">
            店舗で確認しています。承認されると {fmtDateLong(pending.effectiveDate)} から休会となります。
          </Notice>
        )}
        {member.status === "suspended" && <Notice tone="info">現在休会中です。</Notice>}

        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs font-bold text-ink-2">休会期間</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[1, 2, 3].map((m) => (
              <button
                key={m}
                disabled={disabled}
                onClick={() => setMonths(m)}
                className={cx("rounded-xl border-2 py-3 text-center font-bold transition", months === m ? "border-navy-700 bg-navy-50 text-navy-700" : "border-line-2 text-ink-2")}
              >
                <span className="font-en text-xl">{m}</span>
                <span className="text-xs">か月</span>
              </button>
            ))}
          </div>
          <dl className="mt-4 divide-y divide-line-2 rounded-xl bg-surface px-4 text-[13px]">
            <div className="flex justify-between py-2.5">
              <dt className="text-ink-3">休会期間</dt>
              <dd className="font-bold">
                {fmtMonth(startMonth)}〜{fmtMonth(endMonth)}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-ink-3">休会中の月額</dt>
              <dd className="font-bold">
                {yen(settings.suspendFee)}
                <span className="text-xs font-normal text-ink-3">（通常 {yen(plan.monthlyFee)}）</span>
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-ink-3">復帰</dt>
              <dd className="font-bold">{fmtMonth(addMonths(endMonth, 1))}から自動復帰</dd>
            </div>
          </dl>
        </div>

        <Field label="休会の理由（任意）">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="例：出張のため" disabled={disabled} />
        </Field>

        <ul className="space-y-1 rounded-xl bg-white p-4 text-[11px] leading-relaxed text-ink-3 shadow-card">
          <li>・休会期間中は予約・入室ができません。</li>
          <li>・休会開始日以降のご予約は自動的にキャンセルされます。</li>
          <li>・申請は毎月末日までに承認されたものが翌月から適用されます。</li>
        </ul>

        <Button
          size="lg"
          full
          disabled={disabled}
          onClick={() => {
            submitRequest({ memberId: member.id, kind: "suspend", months, effectiveDate: start, reason });
            toast({ title: "休会を申請しました", desc: "店舗で確認後、適用されます", tone: "success" });
            router.push("/member/mypage");
          }}
        >
          休会を申請する
        </Button>
      </div>
    </div>
  );
}
