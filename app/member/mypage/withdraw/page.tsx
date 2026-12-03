"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, TriangleExclamationPoint } from "lucide-react";
import { endOfMonth, fmtDateLong, todayStr } from "@/lib/date";
import { cx } from "@/lib/format";
import { useMe } from "@/lib/hooks";
import { toast, useStore } from "@/lib/store";
import { Button, Field, Notice, Textarea } from "@/components/ui";
import { SubHeader } from "@/components/member/sub-header";

const REASONS = ["転居のため", "利用頻度が減ったため", "料金面", "他施設へ移るため", "体調・怪我のため", "その他"];

export default function WithdrawPage() {
  const router = useRouter();
  const { member } = useMe();
  const requests = useStore((s) => s.requests);
  const submitRequest = useStore((s) => s.submitRequest);
  const [reason, setReason] = useState<string | null>(null);
  const [detail, setDetail] = useState("");
  const [agree, setAgree] = useState(false);
  if (!member) return null;

  const effective = endOfMonth(todayStr());
  const pending = requests.find((r) => r.memberId === member.id && r.status === "pending" && r.kind === "withdraw");
  const disabled = member.status === "withdrawn" || !!pending;

  return (
    <div>
      <SubHeader title="退会の申請" />
      <div className="space-y-4 px-4 pt-4">
        {pending && (
          <Notice tone="warn" icon={<Clock size={18} />} title="退会を申請中です">
            店舗で確認しています。{fmtDateLong(pending.effectiveDate)}付で退会となります。
          </Notice>
        )}
        <div className="rounded-2xl bg-white p-4 shadow-card">
          <p className="text-xs text-ink-3">退会日</p>
          <p className="mt-1 text-lg font-black">{fmtDateLong(effective)}</p>
          <p className="mt-1 text-[11px] text-ink-3">当月末での退会となり、翌月以降の会費は発生しません。</p>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold text-ink-2">退会の理由（アンケート）</p>
          <div className="grid grid-cols-2 gap-2">
            {REASONS.map((r) => (
              <button
                key={r}
                disabled={disabled}
                onClick={() => setReason(r)}
                className={cx("rounded-xl border-2 bg-white px-3 py-2.5 text-xs font-bold transition", reason === r ? "border-navy-700 text-navy-700" : "border-transparent text-ink-2 shadow-card")}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <Field label="ご意見・ご要望（任意）">
          <Textarea value={detail} onChange={(e) => setDetail(e.target.value)} disabled={disabled} placeholder="今後の運営の参考にさせていただきます" />
        </Field>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[11px] leading-relaxed text-amber-900">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-bold">
            <TriangleExclamationPoint size={15} />
            ご確認ください
          </p>
          <ul className="space-y-0.5">
            <li>・退会日以降のご予約は自動的にキャンセルされ、入室キーも無効になります。</li>
            <li>・再入会の際は、改めて入会金・事務手数料が必要です。</li>
            <li>・未払い金がある場合は、精算後の退会となります。</li>
          </ul>
        </div>

        <label className="flex items-center gap-2.5 text-[13px] font-bold">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} disabled={disabled} className="h-5 w-5 accent-navy-700" />
          上記の内容を確認しました
        </label>

        <Button
          size="lg"
          variant="danger"
          full
          disabled={disabled || !agree || !reason}
          onClick={() => {
            submitRequest({ memberId: member.id, kind: "withdraw", effectiveDate: effective, reason: [reason, detail].filter(Boolean).join("／") });
            toast({ title: "退会を申請しました", desc: "店舗で確認後、ご連絡いたします", tone: "success" });
            router.push("/member/mypage");
          }}
        >
          退会を申請する
        </Button>
      </div>
    </div>
  );
}
