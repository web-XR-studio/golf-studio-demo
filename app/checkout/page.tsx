"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CircleCheck, CreditCard, Info, Lock, ShieldCheck } from "lucide-react";
import { cx, yen } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Card } from "@/lib/types";
import { LogoMark } from "@/components/logo";

function brandOf(num: string): Card["brand"] {
  const n = num.replace(/\s/g, "");
  if (/^3[47]/.test(n)) return "AMEX";
  if (/^35/.test(n)) return "JCB";
  if (/^5/.test(n)) return "Mastercard";
  return "Visa";
}

const fmtCard = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

const fmtExp = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export default function CheckoutPage() {
  const router = useRouter();
  const live = useStore((s) => s.checkout);
  // 決済完了時にストアのセッションが消えても表示を保つため、開始時点の内容を保持
  const [cs] = useState(live);
  const members = useStore((s) => s.members);
  const completeCheckout = useStore((s) => s.completeCheckout);
  const cancelCheckout = useStore((s) => s.cancelCheckout);
  const [number, setNumber] = useState("4242 4242 4242 4242");
  const [exp, setExp] = useState("12/29");
  const [cvc, setCvc] = useState("123");
  const [holder, setHolder] = useState("");
  const [phase, setPhase] = useState<"form" | "processing" | "done">("form");
  const [error, setError] = useState("");

  if (!cs || (!live && phase === "form")) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <p className="text-sm font-bold">決済セッションが見つかりません</p>
        <p className="mt-2 text-xs text-ink-3">有効期限が切れたか、すでに完了しています。</p>
        <Link href="/member" className="mt-6 inline-block text-sm font-bold text-navy-700 underline">
          会員アプリに戻る
        </Link>
      </div>
    );
  }

  const member = cs?.memberId ? members.find((m) => m.id === cs.memberId) : undefined;
  const email = cs?.draft?.email ?? member?.email ?? "";
  const total = cs?.lines.reduce((a, l) => a + l.amount, 0) ?? 0;
  const isSetup = cs?.purpose === "card_update";
  const valid = number.replace(/\s/g, "").length >= 14 && /^\d{2}\/\d{2}$/.test(exp) && cvc.length >= 3;

  const submit = () => {
    setError("");
    setPhase("processing");
    setTimeout(() => {
      const digits = number.replace(/\s/g, "");
      const res = completeCheckout({ brand: brandOf(digits), last4: digits.slice(-4), exp, valid: true }, digits);
      if (!res.ok) {
        setPhase("form");
        setError(res.message ?? "決済に失敗しました");
        return;
      }
      setPhase("done");
      setTimeout(() => router.push(res.returnTo ?? "/member"), 1300);
    }, 1500);
  };

  return (
    <div>
      <div className="bg-sun-400 px-4 py-2 text-center text-[11px] font-bold text-ink">
        <Info size={13} className="mr-1 inline -translate-y-px" />
        デモ画面：本番では決済代行会社（Stripe・PAY.JP 等）が提供する決済画面に遷移します。カード情報は店舗のサーバーを通過しません。
      </div>
      <div className="mx-auto grid max-w-4xl gap-0 md:my-10 md:grid-cols-2 md:overflow-hidden md:rounded-2xl md:bg-white md:shadow-card">
        {/* summary */}
        <div className="bg-white px-6 py-8 md:border-r md:border-line-2 md:px-10 md:py-12">
          <button
            onClick={() => {
              const back = isSetup ? "/member/mypage/card" : "/member/signup";
              router.push(back);
              setTimeout(cancelCheckout, 400);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-3 hover:text-ink"
          >
            <ArrowLeft size={14} />
            キャンセルして戻る
          </button>
          <div className="mt-6 flex items-center gap-2.5">
            <LogoMark size={28} />
            <span className="text-sm font-bold">GOLF STUDIO 24</span>
          </div>
          {isSetup ? (
            <>
              <p className="mt-6 text-sm text-ink-3">お支払い方法の登録</p>
              <p className="mt-1 text-2xl font-black">月会費のお支払いカード</p>
              <p className="mt-4 text-xs leading-relaxed text-ink-3">登録したカードは、毎月の月会費のお引き落としに利用されます。この画面での請求は発生しません。</p>
            </>
          ) : (
            <>
              <p className="mt-6 text-sm text-ink-3">お支払い金額</p>
              <p className="font-en mt-1 text-4xl font-extrabold tracking-tight">{yen(total)}</p>
              <ul className="mt-6 space-y-3 text-sm">
                {cs?.lines.map((l) => (
                  <li key={l.label} className="flex justify-between gap-4">
                    <span className="text-ink-2">{l.label}</span>
                    <span className="tabular font-medium">{yen(l.amount)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-4 border-t border-line-2 pt-3 font-bold">
                  <span>合計（税込）</span>
                  <span className="tabular">{yen(total)}</span>
                </li>
              </ul>
              <p className="mt-4 rounded-lg bg-surface px-3 py-2.5 text-[11px] leading-relaxed text-ink-3">
                同時に月額サブスクリプション（継続課金）が登録され、翌月から毎月1日に自動決済されます。
              </p>
            </>
          )}
        </div>

        {/* form */}
        <div className="px-6 py-8 md:px-10 md:py-12">
          {phase === "done" ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="grid h-16 w-16 animate-pop place-items-center rounded-full bg-emerald-500 text-white">
                <CircleCheck size={34} />
              </div>
              <p className="mt-4 text-lg font-black">{isSetup ? "カードを登録しました" : "お支払いが完了しました"}</p>
              <p className="mt-1 text-xs text-ink-3">店舗のページに戻ります…</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (valid && phase === "form") submit();
              }}
            >
              <p className="text-[15px] font-bold">{isSetup ? "カード情報を入力" : "カードで支払う"}</p>
              <label className="mt-5 block">
                <span className="mb-1.5 block text-xs font-bold text-ink-2">メールアドレス</span>
                <input value={email} readOnly className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink-2" />
              </label>
              <div className="mt-4">
                <span className="mb-1.5 block text-xs font-bold text-ink-2">カード情報</span>
                <div className="overflow-hidden rounded-lg border border-line focus-within:border-navy-500 focus-within:ring-3 focus-within:ring-navy-100">
                  <div className="flex items-center border-b border-line">
                    <input
                      value={number}
                      onChange={(e) => setNumber(fmtCard(e.target.value))}
                      inputMode="numeric"
                      placeholder="1234 1234 1234 1234"
                      className="font-en h-11 flex-1 px-3 text-sm tracking-wider outline-none"
                    />
                    <span className="pr-3 text-[10px] font-black text-ink-3">{number.length > 1 ? brandOf(number).toUpperCase() : <CreditCard size={18} />}</span>
                  </div>
                  <div className="grid grid-cols-2">
                    <input value={exp} onChange={(e) => setExp(fmtExp(e.target.value))} placeholder="MM / YY" inputMode="numeric" className="font-en h-11 border-r border-line px-3 text-sm outline-none" />
                    <input value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="CVC" inputMode="numeric" className="font-en h-11 px-3 text-sm outline-none" />
                  </div>
                </div>
              </div>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-xs font-bold text-ink-2">カード名義（半角ローマ字）</span>
                <input
                  value={holder}
                  onChange={(e) => setHolder(e.target.value.toUpperCase())}
                  placeholder="TARO YAMADA"
                  className="font-en h-11 w-full rounded-lg border border-line px-3 text-sm uppercase outline-none focus:border-navy-500 focus:ring-3 focus:ring-navy-100"
                />
              </label>

              {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={!valid || phase !== "form"}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink text-[15px] font-bold text-white transition hover:bg-black disabled:opacity-40"
              >
                {phase === "processing" ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    処理しています…
                  </>
                ) : (
                  <>
                    <Lock size={16} />
                    {isSetup ? "カードを登録する" : `${yen(total)} を支払う`}
                  </>
                )}
              </button>

              <div className="mt-6 rounded-xl border border-dashed border-line p-3.5">
                <p className="text-[11px] font-bold text-ink-2">デモ用テストカード</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {[
                    ["4242 4242 4242 4242", "決済成功"],
                    ["4000 0000 0000 0002", "決済失敗"],
                  ].map(([n, label]) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNumber(n)}
                      className={cx("rounded-lg border px-2.5 py-2 text-left transition", number === n ? "border-navy-700 bg-navy-50" : "border-line-2 hover:bg-surface")}
                    >
                      <span className="font-en block text-[10px] text-ink-2">{n}</span>
                      <span className={cx("text-[11px] font-bold", label === "決済失敗" ? "text-red-600" : "text-emerald-700")}>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-ink-3">
                <ShieldCheck size={13} />
                SSL暗号化通信・3Dセキュア対応（本番）
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
