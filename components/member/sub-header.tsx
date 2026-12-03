"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function SubHeader({ title, back = "/member/mypage", desc }: { title: string; back?: string; desc?: string }) {
  return (
    <div className="bg-white px-4 pb-4 pt-3">
      <Link href={back} className="-ml-1 inline-flex items-center gap-0.5 text-xs font-bold text-ink-3 hover:text-navy-700">
        <ChevronLeft size={16} />
        戻る
      </Link>
      <h1 className="mt-1 text-lg font-black">{title}</h1>
      {desc && <p className="mt-1 text-xs leading-relaxed text-ink-3">{desc}</p>}
    </div>
  );
}
