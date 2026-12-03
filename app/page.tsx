import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CircleCheck,
  CreditCard,
  DoorOpen,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  Lock,
  MonitorSmartphone,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Users,
} from "lucide-react";
import { ClientGate } from "@/components/client-gate";
import { PersonaButton, ResetDemoButton } from "@/components/demo-actions";
import { Logo } from "@/components/logo";
import { DemoTag } from "@/components/ui";
import { LineArt, type LineArtName } from "@/components/line-art";
import { PHONE_H, PHONE_W, PhoneFrame, StatusBar } from "@/components/device/phone";
import { buttonClass } from "@/lib/button";
import { cx } from "@/lib/format";
import Image from "next/image";
import golfSwing from "@/assets/photos/golf-swing.webp";
import boothNavy from "@/assets/photos/booth-navy.webp";
import entranceLock from "@/assets/photos/entrance-lock.webp";
import memberEntry from "@/assets/photos/member-entry.webp";
import studioNight from "@/assets/photos/studio-night.webp";
import memberPhone from "@/assets/photos/member-phone.webp";
import ownerLaptop from "@/assets/photos/owner-laptop.webp";
import memberHomeShot from "@/assets/ui/member-home.webp";

// k は改行してよい位置で区切る（スマホ幅で語の途中で折り返さないように）
const STATS: { art: LineArtName; v: string; k: string[] }[] = [
  { art: "booth", v: "4", k: ["打席を", "個別に管理"] },
  { art: "clock", v: "24h", k: ["無人運営に", "対応"] },
  { art: "money", v: "1〜2万円", k: ["月額維持費の", "目安"] },
];

const SCENARIOS = [
  {
    no: "01",
    icon: <KeyRound size={18} />,
    photo: memberEntry,
    pos: "object-[80%_50%]",
    alt: "入口のスマートロックにスマホをかざしてチェックインする会員",
    title: "予約すると、入室キーが自動で発行される",
    desc: "4打席の空き状況から予約すると、Akerun APIで「開始10分前〜終了時刻」だけ有効な合鍵を自動発行。変更・キャンセル時は自動で再発行・削除されます。",
    persona: { id: "m_0001", label: "山本 健太さん（レギュラー）で体験", to: "/member/reserve" },
  },
  {
    no: "02",
    icon: <SlidersHorizontal size={18} />,
    photo: studioNight,
    pos: "object-[86%_55%]",
    alt: "夜のスタジオ。時間帯ごとに予約できるプランを制御",
    title: "プランごとに予約できる範囲を自動制御",
    desc: "同時予約枠数・1日の利用回数・利用可能な曜日／時間帯をプランごとに設定。デイタイム会員が夜や土日を選ぶと、理由付きで予約不可になります。",
    persona: { id: "m_0002", label: "佐藤 美咲さん（デイタイム）で体験", to: "/member/reserve" },
  },
  {
    no: "03",
    icon: <Lock size={18} />,
    photo: memberPhone,
    pos: "object-[48%_35%]",
    alt: "スマホでカード情報を再登録する会員",
    title: "決済エラー → 予約ロック → カード再登録 → 再決済",
    desc: "月額の引き落とし失敗を検知すると自動で予約を停止。会員がカードを再登録したら、店舗側のボタン1つで未払い分を再決済し、ロックを解除します。",
    persona: { id: "m_0003", label: "高橋 誠さん（未払いロック中）で体験", to: "/member" },
  },
  {
    no: "04",
    icon: <LayoutDashboard size={18} />,
    photo: ownerLaptop,
    pos: "object-[64%_45%]",
    alt: "店舗の管理画面で売上を確認するオーナー",
    title: "店舗運営は管理画面ひとつで完結",
    desc: "カレンダーでの枠追加・メンテナンス設定、プラン別会員数の集計、申請の承認、売上CSV出力、hacomonoからの会員CSV取り込みまで対応しています。",
    link: { href: "/admin", label: "店舗管理画面を開く" },
  },
];

const REQUIREMENTS: { group: string; icon: React.ReactNode; items: { label: string; href: string }[] }[] = [
  {
    group: "会員向け機能（スマホWeb / LINE連携）",
    icon: <Smartphone size={18} />,
    items: [
      { label: "LINEログイン／メールでの新規会員登録・マイページ", href: "/member/login" },
      { label: "4打席の空き状況カレンダー・予約／変更／キャンセル（フリー練習・レッスン）", href: "/member/reserve" },
      { label: "プラン別の予約制限（同時予約数・1日の回数・曜日／時間帯）", href: "/admin/plans" },
      { label: "プラン変更・休会・退会の申請", href: "/member/mypage" },
      { label: "決済エラー時のクレジットカード再登録", href: "/member/mypage/card" },
    ],
  },
  {
    group: "クレジットカード決済・未払い制御",
    icon: <CreditCard size={18} />,
    items: [
      { label: "入会時の初期費用（入会金・事務手数料・初月会費）決済", href: "/member/signup" },
      { label: "月額サブスクリプションの自動課金", href: "/admin/payments" },
      { label: "引き落とし失敗時の予約ロック（自動）", href: "/admin/members" },
      { label: "カード再登録後、店舗操作で未払い分を再決済", href: "/admin/members" },
      { label: "決済代行のリンク型（外部決済画面）で実装", href: "/member/signup" },
    ],
  },
  {
    group: "入退室管理連携（Akerun API）",
    icon: <DoorOpen size={18} />,
    items: [
      { label: "予約確定時に、予約時間の前後だけ有効な合鍵を自動発行", href: "/admin/akerun" },
      { label: "予約変更・キャンセル・未払いロック時の合鍵の削除／再発行", href: "/admin/akerun" },
    ],
  },
  {
    group: "店舗管理者向け画面",
    icon: <LayoutDashboard size={18} />,
    items: [
      { label: "カレンダー上での枠の作成・追加・ブロック（メンテナンス）", href: "/admin/schedule" },
      { label: "総会員数・プラン別会員数の集計表示", href: "/admin" },
      { label: "会員一覧・ステータス（有効／休会／退会／未払いロック）・決済状況", href: "/admin/members" },
      { label: "売上データのCSV出力", href: "/admin/payments" },
      { label: "hacomonoからの会員データCSVインポート", href: "/admin/import" },
    ],
  },
];

const COSTS = [
  { item: "サーバー（VPS・Ubuntu / Nginx）", cost: "1,500〜3,000円", note: "Next.js アプリを稼働" },
  { item: "データベース（Supabase / PostgreSQL）", cost: "0〜4,000円", note: "会員数に応じて無料枠〜Proプラン" },
  { item: "ドメイン・SSL", cost: "約150円", note: "SSLは無料証明書を利用" },
  { item: "LINEログイン / メール送信", cost: "0円", note: "無料枠の範囲で運用" },
  { item: "バックアップ・死活監視", cost: "0〜500円", note: "日次バックアップ・障害通知" },
];

const PHONE_SCALE = 0.56;

/** 参考サイトと同じく、傾けた写真を重ね、手前に実際のデモ画面を表示したスマホを置く */
function HeroVisual() {
  const photo = "absolute overflow-hidden rounded-[6px] bg-white shadow-[0_22px_44px_-20px_rgba(1,23,72,0.5)] ring-1 ring-black/5";
  return (
    <div className="relative mx-auto h-[540px] w-[560px] shrink-0 max-sm:[zoom:0.6] max-[359px]:[zoom:0.52]">
      <div className={cx(photo, "left-0 top-[78px] h-[300px] w-[238px] -rotate-6")}>
        <Image src={golfSwing} alt="打席でスイングする会員" fill sizes="240px" preload placeholder="blur" className="object-cover" />
      </div>
      <div className={cx(photo, "right-0 top-[6px] h-[176px] w-[262px] rotate-[4deg]")}>
        <Image src={boothNavy} alt="紺の壁の打席。スクリーンとゴルフマット" fill sizes="270px" preload placeholder="blur" className="object-cover object-[84%_58%]" />
      </div>
      <div className={cx(photo, "bottom-[6px] right-[10px] h-[232px] w-[188px] -rotate-[4deg]")}>
        <Image src={entranceLock} alt="入口のスマートロックにスマホをかざす様子" fill sizes="190px" placeholder="blur" className="object-cover object-[60%_50%]" />
      </div>

      {/* phone */}
      <div className="absolute left-[164px] top-[30px] rotate-[2deg]" style={{ width: PHONE_W * PHONE_SCALE, height: PHONE_H * PHONE_SCALE }}>
        <div className="origin-top-left" style={{ transform: `scale(${PHONE_SCALE})` }}>
          <PhoneFrame>
            <StatusBar className="bg-white" />
            <Image src={memberHomeShot} alt="会員アプリのホーム画面（次回の予約と入室キー）" width={390} height={790} preload className="h-auto w-full" />
          </PhoneFrame>
        </div>
      </div>

      {/* floating notes */}
      <div className="absolute left-[392px] top-[214px] flex animate-pop items-center gap-2 whitespace-nowrap rounded-full bg-white py-1.5 pl-1.5 pr-3.5 text-[12px] font-bold shadow-[0_10px_30px_-10px_rgba(1,23,72,0.35)]">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white">
          <CircleCheck size={14} />
        </span>
        合鍵を自動発行しました
      </div>
      <div className="absolute left-[-6px] top-[408px] flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 shadow-[0_10px_30px_-10px_rgba(1,23,72,0.35)]">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-700 text-sun-400">
          <CalendarCheck size={16} />
        </span>
        <span className="leading-tight">
          <span className="block text-[10px] font-bold text-ink-3">予約が確定しました</span>
          <span className="font-en block text-[13px] font-extrabold text-ink">BOOTH 2・19:00–20:00</span>
        </span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* header */}
      <header className="sticky top-0 z-40 border-b border-line-2 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <Logo sub="予約・会員管理システム" />
            <DemoTag />
          </div>
          <nav className="flex items-center gap-2">
            <Link href="/member/login" className={buttonClass("ghost", "sm", false, "max-sm:hidden!")}>
              会員アプリ
            </Link>
            <Link href="/admin" className={buttonClass("primary", "sm")}>
              管理画面
            </Link>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section className="px-3 pt-3 sm:px-4 sm:pt-4">
        <div className="relative overflow-hidden rounded-[28px] bg-mist">
          <div aria-hidden className="grain-circle absolute -bottom-56 -left-40 h-[620px] w-[620px] opacity-70" />
          <div aria-hidden className="grain-circle absolute -right-32 -top-48 h-[520px] w-[520px] opacity-50" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 py-12 lg:grid-cols-[1fr_560px] lg:gap-8 lg:py-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-navy-700 shadow-card">
                <span className="h-1.5 w-1.5 rounded-full bg-sun-500" />
                インドアゴルフスタジオ専用／無人・省人運営向け
              </p>
              <h1 className="mt-5 text-[32px] font-black leading-[1.35] tracking-tight text-ink sm:text-[42px]">
                <span className="inline-block">予約・会員・決済・</span>
                <span className="inline-block">入退室を、</span>
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10">ひとつのシステムで。</span>
                  <span className="absolute inset-x-0 bottom-1 z-0 h-3 bg-sun-300/70" />
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-loose text-ink-2">
                現在hacomonoで運用されている実務機能をベースに、1店舗・4打席の運営に必要な機能だけに絞り込んだ自社専用システムのデモ版です。
                実際の操作感をそのままお試しいただけます。
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/member/login" className={buttonClass("primary", "lg")}>
                  <Smartphone size={18} />
                  会員アプリを体験する
                </Link>
                <Link href="/admin" className={buttonClass("outline", "lg")}>
                  <MonitorSmartphone size={18} />
                  店舗管理画面を見る
                </Link>
              </div>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-2.5 sm:gap-3">
                {STATS.map((s) => (
                  <div key={s.v} className="rounded-2xl bg-white/80 p-3 ring-1 ring-ink/5 sm:p-4">
                    <LineArt name={s.art} size={40} className="text-ink" />
                    <dt className="font-en mt-3 whitespace-nowrap text-[17px] font-extrabold leading-none text-navy-700 sm:text-[22px]">{s.v}</dt>
                    <dd className="mt-1.5 text-[10.5px] leading-snug text-ink-3 sm:text-[11px]">
                      {s.k.map((part) => (
                        <span key={part} className="inline-block">{part}</span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* scenarios */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <p className="font-en text-xs font-bold tracking-[0.2em] text-sun-500">DEMO SCENARIO</p>
          <h2 className="mt-2 text-2xl font-black sm:text-3xl">デモで確認いただきたい4つのポイント</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">ボタンを押すと、デモ用の会員でログインした状態で該当画面が開きます。</p>
          <ClientGate compact>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {SCENARIOS.map((s) => (
                <div key={s.no} className="grid overflow-hidden rounded-2xl bg-white shadow-card lg:grid-cols-[40%_1fr]">
                  <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[300px]">
                    <Image src={s.photo} alt={s.alt} fill sizes="(min-width: 1024px) 230px, (min-width: 768px) 50vw, 100vw" placeholder="blur" className={cx("object-cover", s.pos)} />
                    <span className="font-en absolute left-3 top-3 grid h-9 min-w-9 place-items-center rounded-lg bg-white px-1.5 text-[15px] font-extrabold text-navy-700 shadow-sm">{s.no}</span>
                  </div>
                  <div className="flex flex-col p-6">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-navy-50 text-navy-700">{s.icon}</span>
                    <h3 className="mt-3.5 text-[17px] font-bold leading-snug">{s.title}</h3>
                    <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-2">{s.desc}</p>
                    <div className="mt-5">
                      {s.persona ? (
                        <PersonaButton memberId={s.persona.id} to={s.persona.to} className={buttonClass("soft", "md", true)}>
                          {s.persona.label}
                          <ArrowRight size={16} />
                        </PersonaButton>
                      ) : (
                        <Link href={s.link!.href} className={buttonClass("soft", "md", true)}>
                          {s.link!.label}
                          <ArrowRight size={16} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ClientGate>
        </div>
      </section>

      {/* requirements */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <p className="font-en text-xs font-bold tracking-[0.2em] text-sun-500">REQUIREMENTS</p>
          <h2 className="mt-2 text-2xl font-black sm:text-3xl">ご依頼の必須機能はすべてデモに実装済みです</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">各項目をクリックすると、該当する画面が開きます。</p>
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {REQUIREMENTS.map((g) => (
              <div key={g.group} className="rounded-2xl border border-line p-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-sun-100 text-sun-700">{g.icon}</span>
                  <h3 className="font-bold">{g.group}</h3>
                </div>
                <ul className="mt-4 space-y-1">
                  {g.items.map((it) => (
                    <li key={it.label}>
                      <Link href={it.href} className="group flex items-start gap-2.5 rounded-lg px-2 py-2 text-[13px] leading-relaxed text-ink-2 transition hover:bg-navy-50 hover:text-navy-700">
                        <CircleCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span className="flex-1">{it.label}</span>
                        <ArrowRight size={14} className="mt-1 shrink-0 opacity-0 transition group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* architecture */}
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-2">
          <div>
            <p className="font-en text-xs font-bold tracking-[0.2em] text-sun-400">ARCHITECTURE</p>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">本番環境の構成と月額維持費</h2>
            <p className="mt-4 text-sm leading-loose text-white/70">
              本デモは画面と操作の流れをご確認いただくため、データベースを使わずブラウザ内の仮想データで動作しています。本番では下記の構成で、決済代行会社・Akerun・LINEと直接連携します。ソースコード・各種アカウントはすべて貴社へ譲渡します。
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-[13px]">
              {[
                ["画面・API", "Next.js / React / TypeScript"],
                ["データベース", "Supabase（PostgreSQL）"],
                ["認証", "LINEログイン / メール認証"],
                ["決済", "Stripe Billing（リンク型）＋Webhook"],
                ["入退室", "Akerun API（合鍵の発行・削除）"],
                ["インフラ", "Ubuntu VPS / Nginx"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10">
                  <p className="text-[11px] text-white/50">{k}</p>
                  <p className="mt-1 font-bold">{v}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 text-ink">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-navy-700" />
              <h3 className="font-bold">月額維持費の目安（固定費）</h3>
            </div>
            <table className="mt-4 w-full text-[13px]">
              <tbody className="divide-y divide-line-2">
                {COSTS.map((c) => (
                  <tr key={c.item}>
                    <td className="py-3 pr-3">
                      <p className="font-bold">{c.item}</p>
                      <p className="text-[11px] text-ink-3">{c.note}</p>
                    </td>
                    <td className="tabular whitespace-nowrap py-3 text-right font-bold">{c.cost}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink">
                  <td className="pt-3 font-bold">合計</td>
                  <td className="pt-3 text-right">
                    <span className="font-en text-xl font-extrabold text-navy-700">約2,000〜8,000円</span>
                    <span className="text-xs text-ink-3"> /月</span>
                  </td>
                </tr>
              </tfoot>
            </table>
            <p className="mt-4 text-[11px] leading-relaxed text-ink-3">
              ※ ご希望の「月1〜2万円以内」に収まる構成です。決済手数料（売上に対する料率）とAkerunのご契約費用は別途です。金額は目安で、為替や各サービスの料金改定により変動します。
            </p>
          </div>
        </div>
      </section>

      {/* entry */}
      <section className="py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 md:grid-cols-2">
          <Link href="/member/login" className="group flex items-center gap-5 rounded-2xl bg-surface p-6 transition hover:bg-navy-50">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-navy-700 shadow-card">
              <CalendarCheck size={26} />
            </span>
            <span className="flex-1">
              <span className="block text-lg font-bold">会員アプリ（スマホWeb）</span>
              <span className="mt-1 block text-[13px] text-ink-3">会員登録・予約・入室キー・マイページ</span>
            </span>
            <ArrowRight className="text-navy-700 transition group-hover:translate-x-1" />
          </Link>
          <Link href="/admin" className="group flex items-center gap-5 rounded-2xl bg-surface p-6 transition hover:bg-navy-50">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-navy-700 shadow-card">
              <Users size={26} />
            </span>
            <span className="flex-1">
              <span className="block text-lg font-bold">店舗管理画面（PC・タブレット）</span>
              <span className="mt-1 block text-[13px] text-ink-3">枠管理・会員管理・決済・集計・CSV</span>
            </span>
            <ArrowRight className="text-navy-700 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-line-2 bg-surface py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 text-xs text-ink-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <FileSpreadsheet size={14} />
            本デモはご提案用のサンプルです。表示される会員・決済・入退室データはすべて架空のもので、お使いのブラウザ内にのみ保存されます。
          </div>
          <ClientGate fallback={null} toaster={false}>
            <ResetDemoButton className="text-ink-2 hover:text-navy-700" />
          </ClientGate>
        </div>
      </footer>
    </div>
  );
}
