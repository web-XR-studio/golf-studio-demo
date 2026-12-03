import type { CSSProperties } from "react";
import { cx } from "@/lib/format";
import booth from "@/assets/line/line-booth.webp";
import clock from "@/assets/line/line-clock.webp";
import money from "@/assets/line/line-money.webp";
import calendar from "@/assets/line/line-calendar.webp";
import phoneKey from "@/assets/line/line-phone-key.webp";
import cardRefresh from "@/assets/line/line-card-refresh.webp";

const ART = { booth, clock, money, calendar, phoneKey, cardRefresh };
export type LineArtName = keyof typeof ART;

/**
 * 細い線画イラスト。透過WebPをマスクとして使うので、文字色（text-*）で線の色を変えられます。
 */
export function LineArt({ name, size = 56, className, label }: { name: LineArtName; size?: number; className?: string; label?: string }) {
  const url = `url(${ART[name].src})`;
  const style: CSSProperties = {
    width: size,
    height: size,
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
  };
  return <span role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cx("inline-block shrink-0 bg-current", className)} style={style} />;
}
