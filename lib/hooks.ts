"use client";

import { useEffect, useState } from "react";
import { useStore } from "./store";

export function useMe() {
  const currentMemberId = useStore((s) => s.currentMemberId);
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const member = members.find((m) => m.id === currentMemberId) ?? null;
  const plan = member ? (plans.find((p) => p.id === member.planId) ?? plans[0]) : null;
  return { member, plan };
}

/** 一定間隔で現在時刻を更新（鍵の有効状態などの表示用） */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
