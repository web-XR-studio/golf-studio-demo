"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { useStore, toast } from "@/lib/store";
import { cx } from "@/lib/format";
import { Button, Modal } from "./ui";

export function PersonaButton({ memberId, to = "/member", children, className }: { memberId: string; to?: string; children: ReactNode; className?: string }) {
  const router = useRouter();
  const loginAs = useStore((s) => s.loginAs);
  return (
    <button
      className={className}
      onClick={() => {
        loginAs(memberId);
        router.push(to);
      }}
    >
      {children}
    </button>
  );
}

export function ResetDemoButton({ className, compact }: { className?: string; compact?: boolean }) {
  const reset = useStore((s) => s.reset);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx("inline-flex items-center gap-1.5 text-xs font-bold", className)}>
        <RotateCcw size={14} />
        {compact ? "リセット" : "デモデータをリセット"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="デモデータをリセット"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              やめる
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                reset();
                setOpen(false);
                toast({ title: "デモデータを初期状態に戻しました", tone: "success" });
              }}
            >
              リセットする
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-2">
          予約・会員・決済などの操作内容をすべて破棄し、初期のサンプルデータに戻します。データはこのブラウザ内にのみ保存されているため、他の方には影響しません。
        </p>
      </Modal>
    </>
  );
}
