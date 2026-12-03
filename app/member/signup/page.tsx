"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, ChevronRight, CircleCheck, CreditCard, ExternalLink, Mail, MessageCircle, Sparkles } from "lucide-react";
import { cx, yen } from "@/lib/format";
import { daysLabel, timeBandLabel } from "@/lib/rules";
import { useStore } from "@/lib/store";
import type { SignupDraft } from "@/lib/types";
import { Button, Field, Input, Select } from "@/components/ui";

const STEPS = ["登録方法", "お客様情報", "プラン選択", "確認・お支払い"];

const EMPTY: SignupDraft = { name: "", kana: "", email: "", phone: "", birth: "", gender: "未回答", planId: "regular", lineLinked: false };

export default function SignupPage() {
  const router = useRouter();
  const plans = useStore((s) => s.plans);
  const settings = useStore((s) => s.settings);
  const members = useStore((s) => s.members);
  const startCheckout = useStore((s) => s.startCheckout);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<SignupDraft>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof SignupDraft, string>>>({});
  const [agree, setAgree] = useState(false);
  const [lineLoading, setLineLoading] = useState(false);

  const set = <K extends keyof SignupDraft>(k: K, v: SignupDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const plan = plans.find((p) => p.id === draft.planId) ?? plans[0];
  const lines = [
    { label: "入会金", amount: settings.admissionFee },
    { label: "事務手数料", amount: settings.adminFee },
    { label: `初月会費（${plan.name}）`, amount: plan.monthlyFee },
  ];
  const total = lines.reduce((a, l) => a + l.amount, 0);

  const validate = () => {
    const e: typeof errors = {};
    if (!draft.name.trim()) e.name = "氏名を入力してください";
    if (!/^[ぁ-んー\s　]+$/.test(draft.kana.trim())) e.kana = "ひらがなで入力してください";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.email)) e.email = "メールアドレスの形式が正しくありません";
    else if (members.some((m) => m.email.toLowerCase() === draft.email.toLowerCase())) e.email = "このメールアドレスはすでに登録されています";
    if (!/^0\d{1,4}-?\d{1,4}-?\d{3,4}$/.test(draft.phone)) e.phone = "電話番号の形式が正しくありません";
    if (!draft.birth) e.birth = "生年月日を入力してください";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const fillSample = () =>
    setDraft((d) => ({
      ...d,
      name: d.name || "鈴木 一郎",
      kana: d.kana || "すずき いちろう",
      email: `ichiro.suzuki.${Math.floor(Math.random() * 900 + 100)}@example.jp`,
      phone: "080-1111-2222",
      birth: "1990-04-01",
      gender: "男性",
    }));

  return (
    <div className="min-h-full bg-surface">
      <div className="sticky top-0 z-20 bg-white px-4 pb-3 pt-3 shadow-[0_1px_0_var(--color-line-2)]">
        <div className="flex items-center justify-between">
          {step === 0 ? (
            <Link href="/member/login" className="inline-flex items-center gap-1 text-xs font-bold text-ink-3">
              <ArrowLeft size={14} />
              ログインへ
            </Link>
          ) : (
            <button onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 text-xs font-bold text-ink-3">
              <ArrowLeft size={14} />
              戻る
            </button>
          )}
          <span className="text-[13px] font-black">新規会員登録</span>
          <span className="w-14" />
        </div>
        <ol className="mt-3 grid grid-cols-4 gap-1.5">
          {STEPS.map((s, i) => (
            <li key={s} className="text-center">
              <div className={cx("h-1 rounded-full", i <= step ? "bg-navy-700" : "bg-line")} />
              <p className={cx("mt-1 text-[10px] font-bold", i === step ? "text-navy-700" : i < step ? "text-ink-2" : "text-ink-4")}>{s}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="px-4 pb-8 pt-5">
        {step === 0 && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white p-5 shadow-card">
              <p className="flex items-center gap-1.5 text-sm font-black">
                <Sparkles size={16} className="text-sun-500" />
                GOLF STUDIO 24 へようこそ
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-2">24時間いつでも、スマホひとつで予約から入室まで。まずは登録方法を選んでください。</p>
            </div>
            <Button
              variant="line"
              size="lg"
              full
              disabled={lineLoading}
              onClick={() => {
                setLineLoading(true);
                setTimeout(() => {
                  setLineLoading(false);
                  setDraft((d) => ({ ...d, lineLinked: true, name: "鈴木 一郎" }));
                  setStep(1);
                }, 1000);
              }}
            >
              {lineLoading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <MessageCircle size={20} fill="currentColor" />}
              LINEで登録する（おすすめ）
            </Button>
            <Button
              variant="outline"
              size="lg"
              full
              onClick={() => {
                setDraft((d) => ({ ...d, lineLinked: false }));
                setStep(1);
              }}
            >
              <Mail size={18} />
              メールアドレスで登録する
            </Button>
            <ul className="space-y-2 rounded-2xl bg-white p-4 text-xs text-ink-2 shadow-card">
              {["LINEで登録すると、予約確認やお知らせがLINEに届きます", "入会金・事務手数料・初月会費はクレジットカードでお支払い", "登録完了後すぐに予約できます"].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            {draft.lineLinked && (
              <div className="flex items-center gap-2 rounded-xl bg-[#06C755]/10 px-3.5 py-2.5 text-xs font-bold text-[#05a647]">
                <CircleCheck size={15} />
                LINEアカウントと連携しました
              </div>
            )}
            <div className="space-y-4 rounded-2xl bg-white p-4 shadow-card">
              <Field label="氏名" required error={errors.name}>
                <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="例：山田 太郎" />
              </Field>
              <Field label="ふりがな" required error={errors.kana}>
                <Input value={draft.kana} onChange={(e) => set("kana", e.target.value)} placeholder="例：やまだ たろう" />
              </Field>
              <Field label="メールアドレス" required error={errors.email}>
                <Input type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} placeholder="例：taro@example.jp" />
              </Field>
              <Field label="電話番号" required error={errors.phone}>
                <Input type="tel" value={draft.phone} onChange={(e) => set("phone", e.target.value)} placeholder="例：090-1234-5678" />
              </Field>
              <div className="grid grid-cols-[1.4fr_1fr] gap-3">
                <Field label="生年月日" required error={errors.birth}>
                  <Input type="date" value={draft.birth} onChange={(e) => set("birth", e.target.value)} />
                </Field>
                <Field label="性別">
                  <Select value={draft.gender} onChange={(e) => set("gender", e.target.value as SignupDraft["gender"])}>
                    {["未回答", "男性", "女性", "その他"].map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </Select>
                </Field>
              </div>
            </div>
            <button onClick={fillSample} className="w-full text-center text-[11px] font-bold text-navy-600 underline underline-offset-2">
              デモ用：サンプル情報を入力する
            </button>
            <Button size="lg" full onClick={() => validate() && setStep(2)}>
              次へ（プラン選択）
              <ChevronRight size={18} />
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            {plans
              .filter((p) => p.active)
              .map((p) => {
                const active = draft.planId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => set("planId", p.id)}
                    className={cx("relative w-full rounded-2xl border-2 bg-white p-4 text-left shadow-card transition", active ? "border-navy-700" : "border-transparent")}
                  >
                    {p.id === "regular" && <span className="absolute -top-2.5 left-4 rounded-full bg-sun-400 px-2.5 py-0.5 text-[10px] font-black">人気No.1</span>}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className={cx("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", active ? "border-navy-700 bg-navy-700 text-white" : "border-line")}>
                          {active && <Check size={12} strokeWidth={3} />}
                        </span>
                        <div>
                          <p className="text-[15px] font-black">{p.name}</p>
                          <p className="mt-0.5 text-[11px] text-ink-3">{p.catch}</p>
                        </div>
                      </div>
                      <p className="font-en shrink-0 text-lg font-extrabold">
                        {yen(p.monthlyFee)}
                        <span className="text-[10px] font-normal text-ink-3">/月</span>
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5 pl-8 text-[10px] font-bold text-ink-2">
                      <span className="rounded-full bg-mist px-2 py-0.5">{daysLabel(p.days)}</span>
                      <span className="rounded-full bg-mist px-2 py-0.5">{timeBandLabel(p)}</span>
                      <span className="rounded-full bg-mist px-2 py-0.5">同時予約{p.maxConcurrent}枠</span>
                      {p.lessonPerMonth > 0 && <span className="rounded-full bg-sun-100 px-2 py-0.5 text-sun-700">レッスン月{p.lessonPerMonth}回</span>}
                    </div>
                  </button>
                );
              })}
            <Button size="lg" full onClick={() => setStep(3)} className="!mt-5">
              次へ（確認・お支払い）
              <ChevronRight size={18} />
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white shadow-card">
              <p className="border-b border-line-2 px-4 py-3 text-[13px] font-bold">お客様情報</p>
              <dl className="divide-y divide-line-2 px-4 text-[13px]">
                {[
                  ["氏名", `${draft.name}（${draft.kana}）`],
                  ["メール", draft.email],
                  ["電話番号", draft.phone],
                  ["生年月日", draft.birth.replaceAll("-", "/")],
                  ["LINE連携", draft.lineLinked ? "連携する" : "連携しない"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2.5">
                    <dt className="shrink-0 text-ink-3">{k}</dt>
                    <dd className="truncate text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl bg-white shadow-card">
              <p className="border-b border-line-2 px-4 py-3 text-[13px] font-bold">初回のお支払い</p>
              <dl className="space-y-2 px-4 py-3 text-[13px]">
                {lines.map((l) => (
                  <div key={l.label} className="flex justify-between">
                    <dt className="text-ink-2">{l.label}</dt>
                    <dd className="tabular font-medium">{yen(l.amount)}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex items-end justify-between border-t border-line-2 px-4 py-3">
                <span className="text-[13px] font-bold">合計（税込）</span>
                <span className="font-en text-2xl font-extrabold text-navy-700">{yen(total)}</span>
              </div>
              <p className="px-4 pb-3 text-[11px] leading-relaxed text-ink-3">翌月以降は毎月1日に月会費 {yen(plan.monthlyFee)} を自動でお引き落としします。</p>
            </div>

            <label className="flex items-start gap-2.5 rounded-2xl bg-white p-4 text-xs leading-relaxed shadow-card">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-navy-700" />
              <span>
                <span className="font-bold text-navy-700 underline">利用規約</span>・<span className="font-bold text-navy-700 underline">個人情報の取り扱い</span>
                に同意して入会します
              </span>
            </label>

            <Button
              size="lg"
              full
              disabled={!agree}
              onClick={() => {
                startCheckout({ purpose: "signup", draft, lines, returnTo: "/member/signup/complete" });
                router.push("/checkout");
              }}
            >
              <CreditCard size={18} />
              お支払い画面へ進む
              <ExternalLink size={14} className="opacity-70" />
            </Button>
            <p className="text-center text-[11px] text-ink-3">決済代行会社の安全な決済画面に移動します</p>
          </div>
        )}
      </div>
    </div>
  );
}
