"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 10_000);
  return () => clearInterval(id);
}

function now() {
  const d = new Date();
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** ステータスバーの時刻（現在時刻を表示。サーバー描画時は仮の時刻） */
export function LiveClock({ fallback = "10:00" }: { fallback?: string }) {
  return useSyncExternalStore(subscribe, now, () => fallback);
}
