"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, CirclePause, CreditCard, LogOut, Mail, MessageCircle, Phone, Receipt, SlidersHorizontal, UserMinus } from "lucide-react";
import { fmtDate, fmtDateTime } from "@/lib/date";
import { brandLabel, cx, yen } from "@/lib/format";
import { useMe } from "@/lib/hooks";
import { daysLabel, timeBandLabel } from "@/lib/rules";
import { nextBillingDate, useStore } from "@/lib/store";
import { Badge, Card, StatusBadge } from "@/components/ui";

const KIND_LABEL = { plan_change: "プラン変更", suspend: "休会", withdraw: "退会", resume: "休会からの復帰" } as const;

export default function MyPage() {
  const router = useRouter();
  const { member, plan } = useMe();
  const payments = useStore((s) => s.payments);
  const requests = useStore((s) => s.requests);
  const plans = useStore((s) => s.plans);
  const loginAs = useStore((s) => s.loginAs);
  const settings = useStore((s) => s.settings);
  if (!member || !plan) return null;

  const myPays = payments.filter((p) => p.memberId === member.id).sort((a, b) => b.at.localeCompare(a.at));
  const pending = requests.filter((r) => r.memberId === member.id && r.status === "pending");
  const nextAmount = member.status === "suspended" ? settings.suspendFee : plan.monthlyFee;

  return (
    <div className="space-y-4 px-4 pt-4">
      {/* profile */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-700 to-navy-900 p-5 text-white shadow-card">
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/5" />
        <div className="absolute -bottom-14 right-10 h-32 w-32 rounded-full bg-sun-400/10" />
        <div className="relative flex items-center gap-3.5">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-xl font-black text-navy-700">{member.name.slice(0, 1)}</span>
          <div className="min-w-0">
            <p className="text-[11px] text-white/60">{member.kana}</p>
            <p className="text-lg font-black">{member.name} 様</p>
            <p className="font-en mt-0.5 text-[11px] tracking-wider text-white/60">No. {member.memberNo}</p>
          </div>
        </div>
        <div className="relative mt-4 flex items-center justify-between">
          <span className="rounded-full bg-sun-400 px-3 py-1 text-xs font-black text-ink">{plan.name}プラン</span>
          <StatusBadge status={member.status} className="!bg-white" />
        </div>
      </div>

      {pending.length > 0 && (
        <Card className="p-4">
          <p className="text-[13px] font-bold">申請中の手続き</p>
          <ul className="mt-2 space-y-2">
            {pending.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-amber-900">
                  {KIND_LABEL[r.kind]}
                  {r.kind === "plan_change" && r.toPlanId && `（→ ${plans.find((p) => p.id === r.toPlanId)?.name}）`}
                </span>
                <span className="text-amber-800">店舗確認中・{fmtDate(r.effectiveDate)}適用</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* contract */}
      <Card>
        <div className="border-b border-line-2 px-4 py-3 text-[13px] font-bold">ご契約内容</div>
        <dl className="divide-y divide-line-2 px-4 text-[13px]">
          <Row k="プラン" v={`${plan.name}（${yen(plan.monthlyFee)}/月）`} />
          <Row k="利用可能日時" v={`${daysLabel(plan.days)}・${timeBandLabel(plan)}`} />
          <Row k="同時予約／1日" v={`${plan.maxConcurrent}枠まで／${plan.maxPerDay}回まで`} />
          {plan.lessonPerMonth > 0 && <Row k="レッスン" v={`月${plan.lessonPerMonth}回まで`} />}
          <Row k="入会日" v={fmtDate(member.joinedAt, true)} />
          {member.status !== "withdrawn" && <Row k="次回のお支払い" v={`${fmtDate(nextBillingDate())}・${yen(nextAmount)}`} />}
        </dl>
      </Card>

      {/* payment */}
      <Card>
        <div className="flex items-center justify-between border-b border-line-2 px-4 py-3">
          <p className="text-[13px] font-bold">お支払い方法</p>
          {member.unpaidAmount > 0 && <Badge tone="red">未払い {yen(member.unpaidAmount)}</Badge>}
        </div>
        <Link href="/member/mypage/card" className="flex items-center gap-3 px-4 py-3.5">
          <span className={cx("grid h-10 w-14 place-items-center rounded-lg text-[10px] font-black text-white", member.card.valid ? "bg-gradient-to-br from-navy-600 to-navy-900" : "bg-gradient-to-br from-red-500 to-red-700")}>
            {brandLabel(member.card.brand)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="font-en block text-sm font-bold">•••• {member.card.last4}</span>
            <span className={cx("block text-[11px]", member.card.valid ? "text-ink-3" : "font-bold text-red-600")}>
              {member.card.valid ? `有効期限 ${member.card.exp}` : "決済できませんでした・再登録が必要です"}
            </span>
          </span>
          <span className="text-xs font-bold text-navy-700">変更</span>
          <ChevronRight size={16} className="text-ink-4" />
        </Link>
      </Card>

      {/* history */}
      <Card>
        <div className="flex items-center gap-1.5 border-b border-line-2 px-4 py-3 text-[13px] font-bold">
          <Receipt size={15} className="text-navy-700" />
          お支払い履歴
        </div>
        <ul className="divide-y divide-line-2">
          {myPays.slice(0, 5).map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{p.description}</p>
                <p className="text-[11px] text-ink-3">{fmtDateTime(p.at)}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-en text-sm font-bold">{yen(p.amount)}</p>
                {p.status === "failed" ? <Badge tone="red">失敗</Badge> : <Badge tone="green">完了</Badge>}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* procedures */}
      <Card>
        <div className="border-b border-line-2 px-4 py-3 text-[13px] font-bold">各種お手続き</div>
        <ul className="divide-y divide-line-2">
          {[
            { href: "/member/mypage/plan", icon: SlidersHorizontal, label: "プラン変更の申請", desc: "翌月1日から新しいプランに切り替え" },
            { href: "/member/mypage/suspend", icon: CirclePause, label: "休会の申請", desc: `休会中は月額${yen(settings.suspendFee)}` },
            { href: "/member/mypage/withdraw", icon: UserMinus, label: "退会の申請", desc: "月末での退会となります" },
            { href: "/member/mypage/card", icon: CreditCard, label: "クレジットカードの変更", desc: "決済エラー時の再登録もこちら" },
          ].map((it) => (
            <li key={it.href}>
              <Link href={it.href} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-surface">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-navy-50 text-navy-700">
                  <it.icon size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold">{it.label}</span>
                  <span className="block text-[11px] text-ink-3">{it.desc}</span>
                </span>
                <ChevronRight size={16} className="text-ink-4" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      {/* account */}
      <Card>
        <div className="border-b border-line-2 px-4 py-3 text-[13px] font-bold">アカウント情報</div>
        <dl className="divide-y divide-line-2 px-4 text-[13px]">
          <Row k={<Mail size={14} />} v={member.email} />
          <Row k={<Phone size={14} />} v={member.phone} />
          <Row
            k={<MessageCircle size={14} />}
            v={member.lineLinked ? <span className="font-bold text-[#06C755]">LINE連携済み</span> : <span className="text-ink-3">LINE未連携</span>}
          />
        </dl>
      </Card>

      <button
        onClick={() => {
          loginAs(null);
          router.push("/member/login");
        }}
        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-ink-3 hover:bg-white"
      >
        <LogOut size={15} />
        ログアウト
      </button>
    </div>
  );
}

function Row({ k, v }: { k: React.ReactNode; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="shrink-0 text-ink-3">{k}</dt>
      <dd className="min-w-0 truncate text-right font-medium">{v}</dd>
    </div>
  );
}
