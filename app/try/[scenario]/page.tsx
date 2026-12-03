"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoadingScreen } from "@/components/client-gate";
import { addDays, todayStr, weekday } from "@/lib/date";
import { PERSONAS } from "@/lib/seed";
import { useStore, type Store } from "@/lib/store";

/**
 * 体験用の直接リンク
 * 例：/try/plan-limit … デイタイム会員でログインし、次の土曜日の予約画面を開く
 * 会員画面はログインが必要なため、ここで該当の会員としてログインしてから移動します。
 */
type Scenario = { member: string | null; to: () => string; prepare?: (s: Store) => void };

const nextSaturday = () => {
  const today = todayStr();
  return addDays(today, (6 - weekday(today) + 7) % 7 || 7);
};

const SCENARIOS: Record<string, Scenario> = {
  // 予約 → 入室キーの自動発行（レギュラー会員）
  booking: { member: PERSONAS.main, to: () => "/member/reserve" },
  // プラン別の予約制限（デイタイム会員で土曜日を表示）
  "plan-limit": { member: PERSONAS.daytime, to: () => `/member/reserve?date=${nextSaturday()}` },
  // レッスン枠の予約（プレミアム会員）
  lesson: { member: PERSONAS.premium, to: () => "/member/reserve?tab=lesson" },
  // 未払いロック中の会員がカードを再登録する（完了済みなら未払いロックの状態に戻してから開始）
  "card-update": {
    member: PERSONAS.locked,
    to: () => "/member/mypage/card",
    prepare: (s) => {
      const m = s.members.find((x) => x.id === PERSONAS.locked);
      if (m && m.status !== "locked") s.simulatePaymentFailure(m.id);
    },
  },
  // プラン変更・休会・退会の申請
  request: { member: PERSONAS.main, to: () => "/member/mypage" },
  // 新規会員登録（ログアウトした状態で開始）
  signup: { member: null, to: () => "/member/signup" },
  // LINEログイン（ログアウトした状態で開始）
  login: { member: null, to: () => "/member/login" },
};

export default function TryPage() {
  const { scenario } = useParams<{ scenario: string }>();
  const router = useRouter();

  useEffect(() => {
    const sc = SCENARIOS[scenario];
    if (!sc) {
      router.replace("/");
      return;
    }
    const s = useStore.getState();
    sc.prepare?.(s);
    s.loginAs(sc.member);
    router.replace(sc.to());
  }, [scenario, router]);

  return <LoadingScreen />;
}
