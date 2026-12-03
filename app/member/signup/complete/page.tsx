"use client";

import Link from "next/link";
import { CalendarPlus, CircleCheck, KeyRound, MessageCircle, Smartphone } from "lucide-react";
import { useMe } from "@/lib/hooks";
import { yen } from "@/lib/format";
import { buttonClass } from "@/components/ui";
import Image from "next/image";
import friendsPhoto from "@/assets/photos/friends-highfive.webp";

export default function SignupCompletePage() {
  const { member, plan } = useMe();
  if (!member || !plan) {
    return (
      <div className="p-8 text-center text-sm text-ink-3">
        登録情報が見つかりません。
        <Link href="/member/login" className="mt-4 block font-bold text-navy-700 underline">
          ログイン画面へ
        </Link>
      </div>
    );
  }
  return (
    <div className="min-h-full bg-white px-6 pb-10 text-center">
      <div className="relative -mx-6 aspect-[16/10] overflow-hidden">
        <Image src={friendsPhoto} alt="打席でハイタッチする会員" fill preload sizes="440px" placeholder="blur" className="object-cover object-[50%_30%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white" />
      </div>
      <div className="relative mx-auto -mt-12 grid h-20 w-20 animate-pop place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 ring-4 ring-white">
        <CircleCheck size={42} />
      </div>
      <h1 className="mt-5 text-xl font-black">入会手続きが完了しました</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
        {member.name}様、GOLF STUDIO 24へようこそ！
        <br />
        さっそく打席を予約してみましょう。
      </p>

      <div className="mt-7 rounded-2xl bg-gradient-to-br from-navy-700 to-navy-900 p-5 text-left text-white">
        <p className="font-en text-[11px] tracking-widest text-white/60">MEMBER CARD</p>
        <p className="mt-1 text-lg font-black">{member.name}</p>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="font-en text-xs text-white/60">No. {member.memberNo}</p>
            <p className="mt-1 text-xs">
              {plan.name}プラン・{yen(plan.monthlyFee)}/月
            </p>
          </div>
          <span className="rounded-full bg-sun-400 px-2.5 py-1 text-[10px] font-black text-ink">決済完了</span>
        </div>
      </div>

      <ul className="mt-6 space-y-3 text-left">
        {[
          { icon: CalendarPlus, t: "空いている打席を予約", d: "4打席の空き状況からワンタップで予約" },
          { icon: KeyRound, t: "入室キーが自動で届く", d: "予約時間の10分前から入室できます" },
          { icon: member.lineLinked ? MessageCircle : Smartphone, t: member.lineLinked ? "LINEでお知らせ" : "マイページで確認", d: "予約確認・リマインドをお届けします" },
        ].map((x) => (
          <li key={x.t} className="flex items-center gap-3 rounded-xl bg-surface p-3.5">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-navy-700 shadow-card">
              <x.icon size={18} />
            </span>
            <span>
              <span className="block text-[13px] font-bold">{x.t}</span>
              <span className="block text-[11px] text-ink-3">{x.d}</span>
            </span>
          </li>
        ))}
      </ul>

      <Link href="/member/reserve" className={buttonClass("primary", "lg", true, "mt-7")}>
        <CalendarPlus size={18} />
        打席を予約する
      </Link>
      <Link href="/member" className="mt-3 block text-xs font-bold text-ink-3">
        ホームへ
      </Link>
    </div>
  );
}
