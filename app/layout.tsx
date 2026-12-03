import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const noto = Noto_Sans_JP({
  variable: "--font-noto",
  weight: ["400", "500", "700", "900"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GOLF STUDIO 24 | 予約・会員管理システム（デモ）",
    template: "%s | GOLF STUDIO 24 デモ",
  },
  description: "インドアゴルフスタジオ向け 予約・会員管理・継続課金・Akerun入退室連携システムのデモ版です。",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#012677",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${noto.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
