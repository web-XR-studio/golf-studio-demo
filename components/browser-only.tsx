"use client";

import { use, type ReactNode } from "react";
import { browser } from "react-dom";

/** デモデータは localStorage に保存しているため、ブラウザでのみ描画する */
export function BrowserOnly({ children }: { children: ReactNode }) {
  use(browser("デモデータはブラウザの localStorage に保存されています。"));
  return <>{children}</>;
}
