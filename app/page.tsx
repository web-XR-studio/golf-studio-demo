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
import { buttonClass } from "@/lib/button";

const SCENARIOS = [
  {
    no: "01",
    icon: <KeyRound size={20} />,
    title: "予約すると、入室キーが自動で発行される",
    desc: "4打席の空き状況から予約すると、Akerun APIで「開始10分前〜終了時刻」だけ有効な合鍵を自動発行。変更・キャンセル時は自動で再発行・削除されます。",
    persona: { id: "m_0001", label: "山本 健太さん（レギュラー）で体験", to: "/member/reserve" },
  },
  {
    no: "02",
    icon: <SlidersHorizontal size={20} />,
    title: "プランごとに予約できる範囲を自動制御",
    desc: "同時予約枠数・1日の利用回数・利用可能な曜日／時間帯をプランごとに設定。デイタイム会員が夜や土日を選ぶと、理由付きで予約不可になります。",
    persona: { id: "m_0002", label: "佐藤 美咲さん（デイタイム）で体験", to: "/member/reserve" },
  },
  {
    no: "03",
    icon: <Lock size={20} />,
    title: "決済エラー → 予約ロック → カード再登録 → 再決済",
    desc: "月額の引き落とし失敗を検知すると自動で予約を停止。会員がカードを再登録したら、店舗側のボタン1つで未払い分を再決済し、ロックを解除します。",
    persona: { id: "m_0003", label: "高橋 誠さん（未払いロック中）で体験", to: "/member" },
  },
  {
    no: "04",
    icon: <LayoutDashboard size={20} />,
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

function HeroVisual() {
  const grid = [
    ["ok", "ok", "x", "ok"],
    ["x", "ok", "x", "lesson"],
    ["x", "x", "ok", "lesson"],
    ["ok", "x", "x", "x"],
    ["ok", "ok", "ok", "x"],
  ];
  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[520px]">
      {/* admin window */}
      <div className="absolute right-0 top-6 w-[78%] overflow-hidden rounded-xl border border-line bg-white shadow-pop">
        <div className="flex items-center gap-1.5 border-b border-line-2 bg-mist px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-red-300" />
          <span className="h-2 w-2 rounded-full bg-amber-300" />
          <span className="h-2 w-2 rounded-full bg-emerald-300" />
          <span className="ml-2 text-[10px] font-bold text-ink-3">店舗管理画面</span>
        </div>
        <div className="grid grid-cols-[56px_1fr]">
          <div className="space-y-2 bg-navy-900 p-2.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={`h-2 rounded-full ${i === 0 ? "bg-sun-400" : "bg-white/20"}`} />
            ))}
          </div>
          <div className="space-y-3 p-3.5">
            <div className="grid grid-cols-3 gap-2">
              {[
                ["総会員数", "53"],
                ["今月売上", "84.2万"],
                ["本日予約", "27"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-line-2 p-2">
                  <p className="text-[8px] text-ink-3">{k}</p>
                  <p className="font-en text-sm font-bold text-ink">{v}</p>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-line-2 p-2.5">
              <p className="mb-2 text-[8px] font-bold text-ink-3">月別売上</p>
              <div className="flex h-16 items-end gap-2 border-b border-line-2">
                {[40, 52, 61, 58, 72, 86].map((h, i) => (
                  <div key={i} className={`w-3 rounded-t ${i === 5 ? "bg-navy-700" : "bg-navy-200"}`} style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <div className="space-y-1.5 rounded-lg border border-line-2 p-2.5">
              <p className="text-[8px] font-bold text-ink-3">プラン別会員数</p>
              {[
                ["レギュラー", 82],
                ["プレミアム", 46],
                ["デイタイム", 40],
                ["ホリデー", 34],
              ].map(([k, w]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="w-12 text-[8px] text-ink-2">{k}</span>
                  <div className="h-1.5 flex-1 rounded-full bg-navy-50">
                    <div className="h-1.5 rounded-full bg-navy-700" style={{ width: `${w}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* phone */}
      <div className="absolute bottom-0 left-0 w-[205px] rounded-[2rem] border-[7px] border-ink bg-white shadow-pop">
        <div className="mx-auto mt-1.5 h-1.5 w-12 rounded-full bg-ink/80" />
        <div className="px-3 pb-4 pt-2">
          <p className="font-en text-[10px] font-extrabold text-navy-700">
            GOLF STUDIO <span className="text-sun-500">24</span>
          </p>
          <div className="mt-2 flex gap-1">
            {["今日", "金", "土", "日", "月"].map((d, i) => (
              <div key={d} className={`flex-1 rounded-md py-1 text-center text-[8px] font-bold ${i === 0 ? "bg-navy-700 text-white" : "bg-mist text-ink-2"}`}>
                {d}
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-[22px_repeat(4,1fr)] gap-[3px] text-[7px]">
            <span />
            {[1, 2, 3, 4].map((b) => (
              <span key={b} className="text-center font-bold text-ink-3">
                {b}
              </span>
            ))}
            {grid.map((row, ri) => (
              <div key={ri} className="contents">
                <span className="font-en py-1 text-ink-3">{18 + ri}:00</span>
                {row.map((c, ci) => (
                  <span
                    key={ci}
                    className={`grid place-items-center rounded py-1 font-bold ${
                      c === "ok" ? "bg-navy-50 text-navy-700" : c === "lesson" ? "bg-sun-100 text-sun-700" : "bg-mist text-ink-4"
                    }`}
                  >
                    {c === "ok" ? "○" : c === "lesson" ? "L" : "×"}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-navy-700 p-2.5 text-white">
            <p className="text-[8px] text-white/70">入室キー（Akerun）</p>
            <p className="font-en text-xs font-bold">19:50 – 21:00</p>
            <div className="mt-1.5 rounded-md bg-sun-400 py-1 text-center text-[8px] font-bold text-ink">解錠する</div>
          </div>
        </div>
      </div>
      {/* floating badge */}
      <div className="absolute left-[46%] top-0 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold shadow-card">
        <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white">
          <CircleCheck size={12} />
        </span>
        合鍵を自動発行しました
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
            <Link href="/member/login" className={buttonClass("ghost", "sm", false, "hidden sm:inline-flex")}>
              会員アプリ
            </Link>
            <Link href="/admin" className={buttonClass("primary", "sm")}>
              管理画面
            </Link>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-surface to-white">
        <div className="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-sun-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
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
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                ["4", "打席を個別に管理"],
                ["24h", "無人運営に対応"],
                ["1〜2万円", "月額維持費の目安"],
              ].map(([v, k]) => (
                <div key={k}>
                  <dt className="font-en text-2xl font-extrabold text-navy-700">{v}</dt>
                  <dd className="mt-1 text-xs text-ink-3">{k}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroVisual />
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
                <div key={s.no} className="flex flex-col rounded-2xl bg-white p-6 shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-700 text-sun-400">{s.icon}</span>
                    <span className="font-en text-3xl font-extrabold text-navy-100">{s.no}</span>
                  </div>
                  <h3 className="mt-4 text-[17px] font-bold leading-snug">{s.title}</h3>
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
