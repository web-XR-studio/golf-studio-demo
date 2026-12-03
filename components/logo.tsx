import Image from "next/image";
import { cx } from "@/lib/format";
import flagMark from "@/assets/brand/logo-mark.webp";
import clockMark from "@/assets/brand/logo-mark-clock.webp";

/**
 * ロゴシンボルの切り替え
 * - "flag"  … 扉×フラッグ（無人運営・入室キー）※採用中
 * - "clock" … ゴルフボール×時計（24時間営業）
 * ブラウザのタブ用アイコン（app/icon.png・app/apple-icon.png）は "flag" から作成しています。
 */
const LOGO_VARIANT: "flag" | "clock" = "flag";

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <Image
      src={LOGO_VARIANT === "flag" ? flagMark : clockMark}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cx("shrink-0 select-none rounded-[11%]", className)}
    />
  );
}

export function Logo({ className, light = false, sub }: { className?: string; light?: boolean; sub?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={34} />
      <span className="leading-none">
        <span className={cx("font-en block whitespace-nowrap text-[15px] font-extrabold tracking-tight", light ? "text-white" : "text-navy-700")}>
          GOLF STUDIO <span className="text-sun-500">24</span>
        </span>
        {sub && <span className={cx("mt-1 block whitespace-nowrap text-[10px] font-bold tracking-wider", light ? "text-white/60" : "text-ink-3")}>{sub}</span>}
      </span>
    </span>
  );
}
