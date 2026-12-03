"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ChevronRight, Mail, MessageCircle } from "lucide-react";
import { PERSONAS } from "@/lib/seed";
import { useStore, toast } from "@/lib/store";
import { Button, Field, Input, Modal, StatusBadge, useCloseOnHide } from "@/components/ui";
import Image from "next/image";
import { LogoMark } from "@/components/logo";
import studioNight from "@/assets/photos/studio-night.webp";

const DEMO = [
  { id: PERSONAS.main, desc: "レギュラー／予約・入室キーの基本操作" },
  { id: PERSONAS.daytime, desc: "デイタイム／プランの予約制限を確認" },
  { id: PERSONAS.locked, desc: "未払いロック中／カード再登録の流れ" },
  { id: PERSONAS.premium, desc: "プレミアム／レッスン枠の予約" },
];

export default function LoginPage() {
  const router = useRouter();
  const members = useStore((s) => s.members);
  const loginAs = useStore((s) => s.loginAs);
  const [mode, setMode] = useState<"top" | "email">("top");
  const [email, setEmail] = useState("kenta.yamamoto@example.jp");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [lineStep, setLineStep] = useState<0 | 1 | 2>(0);
  useCloseOnHide(() => setLineStep(0));

  const login = (id: string) => {
    loginAs(id);
    const m = members.find((x) => x.id === id);
    toast({ title: `${m?.name ?? ""}さんでログインしました`, tone: "success" });
    router.push("/member");
  };

  const lineLogin = () => {
    setLineStep(1);
    setTimeout(() => setLineStep(2), 1200);
  };

  return (
    <div className="min-h-full bg-white">
      <div className="relative isolate overflow-hidden bg-[#070f2b] px-6 pb-6 pt-4 text-white">
        <Image src={studioNight} alt="夜のスタジオ。打席のスクリーンにゴルフコースが映っている" fill preload sizes="440px" placeholder="blur" className="-z-20 object-cover object-[80%_62%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#070f2b_0%,rgba(7,15,43,0.72)_26%,rgba(7,15,43,0.18)_56%,rgba(7,15,43,0.82)_100%)]" />
        <Link href="/" className="inline-flex items-center gap-1 text-[11px] font-bold text-white/70 hover:text-white">
          <ArrowLeft size={13} />
          デモトップ
        </Link>
        <div className="mt-4 flex items-center gap-2.5">
          <LogoMark size={40} className="shadow-[0_6px_18px_rgba(0,0,0,0.35)] ring-1 ring-white/20" />
          <div>
            <p className="font-en text-lg font-extrabold leading-none tracking-tight">
              GOLF STUDIO <span className="text-sun-400">24</span>
            </p>
            <p className="mt-1 text-[10px] font-bold tracking-wider text-white/70">24時間営業のインドアゴルフ</p>
          </div>
        </div>
        <div className="mt-[118px]">
          <p className="text-[22px] font-black leading-snug [text-shadow:0_2px_12px_rgba(0,0,0,0.45)]">
            思い立ったら、
            <br />
            深夜でも早朝でも。
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold">
            {["全4打席", "24時間営業", "スマホで入室"].map((t) => (
              <span key={t} className="rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-white/25 backdrop-blur-sm">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 pb-8 pt-6">
        {mode === "top" ? (
          <>
            <h1 className="text-lg font-black">ログイン</h1>
            <p className="mt-1 text-xs text-ink-3">会員の方はLINEまたはメールアドレスでログインしてください。</p>
            <div className="mt-5 space-y-2.5">
              <Button variant="line" size="lg" full onClick={lineLogin}>
                <MessageCircle size={20} fill="currentColor" />
                LINEでログイン
              </Button>
              <Button variant="outline" size="lg" full onClick={() => setMode("email")}>
                <Mail size={18} />
                メールアドレスでログイン
              </Button>
            </div>
            <div className="mt-6 rounded-2xl bg-sun-50 p-4 text-center">
              <p className="text-xs font-bold text-ink-2">はじめての方</p>
              <Link href="/member/signup" className="mt-2 flex h-12 items-center justify-center gap-1 rounded-xl bg-sun-400 text-[15px] font-bold text-ink shadow-sm transition active:scale-[0.98]">
                新規会員登録（入会手続き）
                <ChevronRight size={18} />
              </Link>
              <p className="mt-2 text-[10px] text-ink-3">スマホで最短3分・入会金などのお支払いまで完了します</p>
            </div>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const m = members.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
              if (!m || password.length < 4) {
                setError("メールアドレスまたはパスワードが正しくありません。");
                return;
              }
              login(m.id);
            }}
          >
            <button type="button" onClick={() => setMode("top")} className="mb-3 inline-flex items-center gap-1 text-xs font-bold text-ink-3">
              <ArrowLeft size={14} />
              戻る
            </button>
            <h1 className="text-lg font-black">メールアドレスでログイン</h1>
            <div className="mt-5 space-y-4">
              <Field label="メールアドレス">
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </Field>
              <Field label="パスワード" error={error}>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              </Field>
              <Button type="submit" size="lg" full>
                ログイン
              </Button>
              <p className="text-center text-[11px] text-ink-3">デモでは会員のメールアドレスと任意のパスワード（4文字以上）でログインできます</p>
            </div>
          </form>
        )}

        <div className="mt-8">
          <p className="mb-2 flex items-center gap-2 text-[11px] font-bold text-ink-3">
            <span className="h-px flex-1 bg-line" />
            デモ用アカウントでログイン
            <span className="h-px flex-1 bg-line" />
          </p>
          <div className="space-y-2">
            {DEMO.map((d) => {
              const m = members.find((x) => x.id === d.id);
              if (!m) return null;
              return (
                <button key={d.id} onClick={() => login(m.id)} className="flex w-full items-center gap-3 rounded-xl border border-line-2 px-3.5 py-3 text-left transition hover:border-navy-200 hover:bg-surface">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-50 text-sm font-bold text-navy-700">{m.name.slice(0, 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[13px] font-bold">
                      {m.name}
                      {m.status !== "active" && <StatusBadge status={m.status} />}
                    </span>
                    <span className="block text-[11px] text-ink-3">{d.desc}</span>
                  </span>
                  <ChevronRight size={16} className="text-ink-4" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Modal open={lineStep > 0} onClose={() => setLineStep(0)} title="LINEログイン（デモ）" size="sm">
        {lineStep === 1 ? (
          <div className="flex flex-col items-center py-6">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#06C755]/20 border-t-[#06C755]" />
            <p className="mt-4 text-sm font-bold">LINEで認証しています…</p>
            <p className="mt-1 text-[11px] text-ink-3">本番ではLINEアプリの認証画面に切り替わります</p>
          </div>
        ) : (
          <div>
            <p className="text-[13px] leading-relaxed text-ink-2">LINEアカウントに連携済みの会員情報が見つかりました。</p>
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-surface p-3.5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#06C755] font-bold text-white">山</span>
              <div>
                <p className="text-sm font-bold">山本 健太</p>
                <p className="text-[11px] text-ink-3">GS0001・レギュラープラン</p>
              </div>
            </div>
            <Button variant="line" size="lg" full className="mt-4" onClick={() => login(PERSONAS.main)}>
              この会員でログイン
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
