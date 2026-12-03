"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, CreditCard, ExternalLink, Lock, RefreshCw, ShieldCheck } from "lucide-react";
import { fmtDateTime } from "@/lib/date";
import { cx, yen } from "@/lib/format";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { Button, Notice } from "@/components/ui";
import { SubHeader } from "@/components/member/sub-header";
import { LineArt } from "@/components/line-art";

export default function CardPage() {
  const router = useRouter();
  const params = useSearchParams();
  const updated = params.get("updated") === "1";
  const { member } = useMe();
  const startCheckout = useStore((s) => s.startCheckout);
  if (!member) return null;

  const go = () => {
    startCheckout({ purpose: "card_update", memberId: member.id, lines: [], returnTo: "/member/mypage/card?updated=1" });
    router.push("/checkout");
  };

  return (
    <div>
      <SubHeader title="クレジットカードの変更" desc="月会費のお支払いに使用するクレジットカードを登録・変更します。" />
      <div className="space-y-4 px-4 pt-4">
        {updated && (
          <Notice tone="success" icon={<CircleCheck size={18} />} title="カード情報を更新しました">
            {member.status === "locked" ? "店舗で未払い分の再決済が完了すると、予約が再開されます。" : "次回のお引き落としから新しいカードを利用します。"}
          </Notice>
        )}
        {member.status === "locked" && !member.cardReRegistered && (
          <Notice tone="error" icon={<Lock size={18} />} title="決済エラーのため予約が停止中です">
            未払い金額 {yen(member.unpaidAmount)}。新しいカードを登録後、店舗で再決済を行います。
          </Notice>
        )}
        {member.status === "locked" && member.cardReRegistered && !updated && (
          <Notice tone="warn" icon={<RefreshCw size={18} />} title="店舗の再決済待ちです">
            カードの再登録は完了しています。店舗で再決済が完了するまでお待ちください。
          </Notice>
        )}

        {member.status === "locked" && (
          <div className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card">
            <LineArt name="cardRefresh" size={64} className="text-navy-800" />
            <ol className="min-w-0 flex-1 space-y-1.5 text-xs">
              {[
                { t: "新しいカードを登録", done: member.cardReRegistered || updated },
                { t: "店舗で未払い分を再決済", done: false },
                { t: "予約の停止が解除されます", done: false },
              ].map((s, i) => (
                <li key={s.t} className={cx("flex items-center gap-2", s.done ? "text-emerald-700" : "text-ink-2")}>
                  <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold", s.done ? "bg-emerald-500 text-white" : "bg-navy-50 text-navy-700")}>
                    {s.done ? <CircleCheck size={12} /> : i + 1}
                  </span>
                  <span className={cx(s.done && "line-through decoration-emerald-600/40")}>{s.t}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* card visual */}
        <div
          className={cx(
            "relative aspect-[1.6/1] overflow-hidden rounded-2xl p-5 text-white shadow-pop",
            member.card.valid ? "bg-gradient-to-br from-navy-500 via-navy-700 to-navy-900" : "bg-gradient-to-br from-zinc-400 to-zinc-600",
          )}
        >
          <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 -left-8 h-44 w-44 rounded-full bg-white/5" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="h-8 w-11 rounded-md bg-gradient-to-br from-sun-200 to-sun-500" />
              <span className="font-en text-lg font-black italic">{member.card.brand.toUpperCase()}</span>
            </div>
            <div>
              <p className="font-en text-xl font-bold tracking-[0.18em]">•••• •••• •••• {member.card.last4}</p>
              <div className="mt-2 flex items-end justify-between text-[11px]">
                <span className="font-en uppercase tracking-wider text-white/80">{member.email.split("@")[0].replace(".", " ")}</span>
                <span className="font-en text-white/80">EXP {member.card.exp}</span>
              </div>
            </div>
          </div>
          {!member.card.valid && (
            <span className="absolute right-4 top-14 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold">決済できませんでした</span>
          )}
        </div>
        {member.card.updatedAt && <p className="-mt-2 text-right text-[11px] text-ink-3">最終更新 {fmtDateTime(member.card.updatedAt)}</p>}

        <Button size="lg" full variant={member.status === "locked" ? "danger" : "primary"} onClick={go}>
          <CreditCard size={18} />
          {member.card.valid ? "カード情報を変更する" : "カード情報を再登録する"}
          <ExternalLink size={14} className="opacity-70" />
        </Button>

        <div className="flex gap-2.5 rounded-xl bg-white p-4 text-[11px] leading-relaxed text-ink-3 shadow-card">
          <ShieldCheck size={18} className="shrink-0 text-navy-600" />
          <p>
            決済代行会社の安全な決済画面（リンク型）に移動して登録します。カード番号は決済代行会社で管理され、当スタジオのサーバーには保存されません。
          </p>
        </div>
      </div>
    </div>
  );
}
