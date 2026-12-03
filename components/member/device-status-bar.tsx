"use client";

import { usePathname } from "next/navigation";
import { cx } from "@/lib/format";
import { StatusBar } from "../device/phone";

/** 会員アプリをPCで表示したときのステータスバー。画面上部の色に合わせて文字色を切り替えます */
export function DeviceStatusBar({ className }: { className?: string }) {
  const pathname = usePathname();
  const dark = pathname === "/member/login";
  return <StatusBar tone={dark ? "light" : "dark"} className={cx(dark ? "bg-[#070f2b]" : "bg-white", className)} />;
}
