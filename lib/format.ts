export const yen = (n: number) => `¥${Math.round(n).toLocaleString("ja-JP")}`;

export const num = (n: number) => n.toLocaleString("ja-JP");

export function compactYen(n: number): string {
  if (n >= 10000) {
    const man = n / 10000;
    return `${man >= 100 ? Math.round(man) : Math.round(man * 10) / 10}万`;
  }
  return num(n);
}

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

/** カードブランドの短縮表記（バッジ用） */
export function brandLabel(brand: string): string {
  return brand === "Mastercard" ? "MC" : brand.toUpperCase();
}
