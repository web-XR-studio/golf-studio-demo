"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, CircleCheck, CircleExclamationPoint, Download, FileSpreadsheet, FileUp, TriangleExclamationPoint, Upload } from "lucide-react";
import { downloadCSV, parseCSV, readCSVFile, toCSV } from "@/lib/csv";
import { cx } from "@/lib/format";
import { toast, useStore, type ImportRow } from "@/lib/store";
import type { MemberStatus } from "@/lib/types";
import { Badge, Button, Card, CardHeader, Select } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";

type FieldKey = "memberNo" | "name" | "kana" | "email" | "phone" | "plan" | "status" | "joinedAt";

const FIELDS: { key: FieldKey; label: string; required?: boolean; hints: string[] }[] = [
  { key: "memberNo", label: "会員番号", hints: ["会員番号", "会員ID", "メンバーID", "ID"] },
  { key: "name", label: "氏名", required: true, hints: ["氏名", "名前", "会員名"] },
  { key: "kana", label: "ふりがな", hints: ["カナ", "かな", "フリガナ", "ふりがな", "セイメイ"] },
  { key: "email", label: "メールアドレス", required: true, hints: ["メール", "mail", "Email"] },
  { key: "phone", label: "電話番号", hints: ["電話", "TEL", "携帯"] },
  { key: "plan", label: "プラン", required: true, hints: ["プラン", "契約", "コース"] },
  { key: "status", label: "ステータス", hints: ["ステータス", "状態", "在籍"] },
  { key: "joinedAt", label: "入会日", hints: ["入会日", "契約開始", "登録日"] },
];

const SAMPLE: string[][] = [
  ["会員番号", "氏名", "氏名（カナ）", "メールアドレス", "電話番号", "契約プラン", "会員ステータス", "入会日"],
  ["H-10021", "青木 翔", "アオキ ショウ", "sho.aoki@example.jp", "090-2345-6789", "月会員 レギュラー", "在籍", "2026/04/12"],
  ["H-10022", "上田 麻美", "ウエダ アサミ", "asami.ueda@example.jp", "080-3456-7890", "平日デイタイム会員", "在籍", "2026/05/03"],
  ["H-10023", "大野 健", "オオノ ケン", "ken.ohno@example.jp", "090-4567-8901", "土日ホリデー会員", "休会中", "2026/05/20"],
  ["H-10024", "川口 由香", "カワグチ ユカ", "yuka.kawaguchi@example.jp", "070-5678-9012", "プレミアム（レッスン付）", "在籍", "2026/06/01"],
  ["H-10025", "北村 大樹", "キタムラ ダイキ", "daiki.kitamura@example", "090-6789-0123", "月会員 レギュラー", "在籍", "2026/06/15"],
  ["H-10026", "久保 さやか", "クボ サヤカ", "sayaka.kubo@example.jp", "080-7890-1234", "月会員 レギュラー", "在籍", "2026/07/08"],
  ["H-10027", "山本 健太", "ヤマモト ケンタ", "kenta.yamamoto@example.jp", "090-1234-5678", "月会員 レギュラー", "在籍", "2026/06/12"],
  ["H-10028", "小島 誠一", "コジマ セイイチ", "seiichi.kojima@example.jp", "090-8901-2345", "平日デイタイム会員", "退会", "2026/04/28"],
];

const kataToHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

function guessStatus(v: string): MemberStatus {
  if (/休会/.test(v)) return "suspended";
  if (/退会|解約/.test(v)) return "withdrawn";
  return "active";
}

function guessPlan(name: string, plans: { id: string; name: string }[]): string {
  const hit = plans.find((p) => name.includes(p.name));
  if (hit) return hit.id;
  if (/デイ|平日/.test(name)) return "daytime";
  if (/土日|ホリデー|休日/.test(name)) return "holiday";
  if (/プレミアム|レッスン/.test(name)) return "premium";
  return "regular";
}

function normDate(v: string): string {
  const m = v.trim().match(/^(\d{4})[/\-.年](\d{1,2})[/\-.月](\d{1,2})/);
  if (!m) return "";
  return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
}

export default function ImportPage() {
  const plans = useStore((s) => s.plans);
  const members = useStore((s) => s.members);
  const importMembers = useStore((s) => s.importMembers);
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<FieldKey, number>>({} as Record<FieldKey, number>);
  const [planMap, setPlanMap] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ ok: number; skipped: number } | null>(null);
  const [drag, setDrag] = useState(false);

  const header = rows[0] ?? [];
  const body = rows.slice(1);
  const step = done ? 4 : rows.length ? 3 : 1;

  const load = (text: string, name: string) => {
    const parsed = parseCSV(text);
    if (parsed.length < 2) {
      toast({ title: "CSVを読み込めませんでした", desc: "ヘッダー行とデータ行が必要です", tone: "error" });
      return;
    }
    const head = parsed[0];
    const map = {} as Record<FieldKey, number>;
    for (const f of FIELDS) {
      const idx = head.findIndex((h) => f.hints.some((k) => h.toLowerCase().includes(k.toLowerCase())));
      map[f.key] = idx;
    }
    // 「氏名（カナ）」が氏名に誤マッチしないよう調整
    if (map.name === map.kana && map.kana >= 0) map.name = head.findIndex((h, i) => i !== map.kana && /氏名|名前/.test(h));
    const pm: Record<string, string> = {};
    if (map.plan >= 0) for (const r of parsed.slice(1)) pm[r[map.plan]] ??= guessPlan(r[map.plan] ?? "", plans);
    setRows(parsed);
    setMapping(map);
    setPlanMap(pm);
    setFileName(name);
    setDone(null);
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    load(await readCSVFile(file), file.name);
  };

  const get = (r: string[], k: FieldKey) => (mapping[k] >= 0 ? (r[mapping[k]] ?? "").trim() : "");
  const existingEmails = new Set(members.map((m) => m.email.toLowerCase()));

  const checked = body.map((r) => {
    const errors: string[] = [];
    const warns: string[] = [];
    const email = get(r, "email");
    if (!get(r, "name")) errors.push("氏名が空です");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.push("メール形式が不正");
    else if (existingEmails.has(email.toLowerCase())) errors.push("登録済みのメール（重複）");
    if (!get(r, "joinedAt") || !normDate(get(r, "joinedAt"))) warns.push("入会日なし→本日");
    const status = guessStatus(get(r, "status"));
    if (status === "withdrawn") warns.push("退会者");
    return { r, errors, warns, status };
  });
  const okRows = checked.filter((c) => c.errors.length === 0);
  const missingRequired = FIELDS.filter((f) => f.required && !(mapping[f.key] >= 0));

  const runImport = () => {
    const data: ImportRow[] = okRows.map(({ r, status }) => ({
      memberNo: get(r, "memberNo"),
      name: get(r, "name"),
      kana: kataToHira(get(r, "kana")),
      email: get(r, "email"),
      phone: get(r, "phone"),
      planId: planMap[get(r, "plan")] ?? "regular",
      status,
      joinedAt: normDate(get(r, "joinedAt")),
    }));
    const n = importMembers(data);
    setDone({ ok: n, skipped: checked.length - n });
    toast({ title: `${n}件の会員を取り込みました`, tone: "success" });
  };

  return (
    <div>
      <PageHeader
        title="データ移行（会員CSVインポート）"
        desc="hacomonoからエクスポートした会員データ（CSV）を取り込みます。列の対応付けとプランの割り当てを確認してから登録できます。"
        actions={
          <Button variant="outline" onClick={() => downloadCSV("hacomono_members_sample.csv", SAMPLE)}>
            <Download size={16} />
            サンプルCSV
          </Button>
        }
      />

      {/* steps */}
      <ol className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {["CSVを選択", "列の対応付け", "内容の確認", "取り込み完了"].map((s, i) => {
          const n = i + 1;
          const active = n === step || (step === 3 && n === 2);
          const passed = n < step && !(step === 3 && n === 2);
          return (
            <li key={s} className={cx("flex items-center gap-2.5 rounded-xl px-4 py-3", active ? "bg-navy-700 text-white" : passed ? "bg-white text-navy-700" : "bg-white text-ink-4")}>
              <span className={cx("font-en grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold", active ? "bg-sun-400 text-ink" : passed ? "bg-navy-50" : "bg-mist")}>
                {passed ? <CircleCheck size={14} /> : n}
              </span>
              <span className="text-[13px] font-bold">{s}</span>
            </li>
          );
        })}
      </ol>

      {done ? (
        <Card className="p-10 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white">
            <CircleCheck size={34} />
          </div>
          <p className="mt-4 text-lg font-black">{done.ok}件の会員を登録しました</p>
          <p className="mt-1 text-[13px] text-ink-3">{done.skipped ? `エラーのある${done.skipped}件はスキップしました。` : "すべての行を取り込みました。"}</p>
          <p className="mx-auto mt-4 max-w-lg rounded-xl bg-surface p-4 text-xs leading-relaxed text-ink-2">
            移行した会員には、初回ログイン時にクレジットカードの登録をご案内します（カード情報は安全上CSVで移行できないため）。決済代行会社が同じ場合は、カード情報（トークン）の移行を代行会社に依頼できる場合があります。
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setRows([]);
                setDone(null);
                setFileName("");
              }}
            >
              別のファイルを取り込む
            </Button>
            <Link href="/admin/members" className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy-700 px-4 text-sm font-bold text-white">
              会員一覧を確認
              <ArrowRight size={16} />
            </Link>
          </div>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="p-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              onFile(e.dataTransfer.files[0]);
            }}
            className={cx("flex flex-col items-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition", drag ? "border-navy-500 bg-navy-50" : "border-line")}
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-50 text-navy-700">
              <FileUp size={26} />
            </span>
            <p className="mt-4 text-[15px] font-bold">CSVファイルをドラッグ＆ドロップ</p>
            <p className="mt-1 text-xs text-ink-3">UTF-8／Shift_JIS どちらの文字コードにも対応しています</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button onClick={() => fileRef.current?.click()}>
                <Upload size={16} />
                ファイルを選択
              </Button>
              <Button variant="soft" onClick={() => load(toCSV(SAMPLE), "hacomono_members_sample.csv")}>
                <FileSpreadsheet size={16} />
                サンプルデータで試す
              </Button>
            </div>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <Card>
              <CardHeader title="列の対応付け" sub={`${fileName}・${body.length}行`} action={<button onClick={() => setRows([])} className="text-xs font-bold text-ink-3 hover:text-red-600">ファイルを変更</button>} />
              <div className="grid gap-3 px-5 py-4 sm:grid-cols-2">
                {FIELDS.map((f) => (
                  <label key={f.key} className="block">
                    <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-ink-2">
                      {f.label}
                      {f.required && <span className="rounded bg-red-50 px-1 text-[10px] text-red-600">必須</span>}
                    </span>
                    <Select value={mapping[f.key] ?? -1} onChange={(e) => setMapping({ ...mapping, [f.key]: Number(e.target.value) })} className="!h-10">
                      <option value={-1}>（取り込まない）</option>
                      {header.map((h, i) => (
                        <option key={i} value={i}>
                          {h}
                        </option>
                      ))}
                    </Select>
                  </label>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="プランの割り当て" sub="CSVのプラン名を新システムのプランに対応付けます" />
              <div className="divide-y divide-line-2 px-5">
                {Object.keys(planMap).length === 0 && <p className="py-6 text-[13px] text-ink-3">プラン列を選択してください</p>}
                {Object.entries(planMap).map(([src, dst]) => (
                  <div key={src} className="flex items-center gap-3 py-3">
                    <span className="min-w-0 flex-1 truncate text-[13px]">{src || "（空欄）"}</span>
                    <ArrowRight size={14} className="shrink-0 text-ink-4" />
                    <Select value={dst} onChange={(e) => setPlanMap({ ...planMap, [src]: e.target.value })} className="!h-9 w-44">
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                ))}
              </div>
              <div className="mx-5 mb-5 mt-2 rounded-xl bg-surface p-3.5 text-[11px] leading-relaxed text-ink-3">
                ステータスは「休会」を含む値→休会中、「退会」「解約」を含む値→退会、それ以外→有効 として取り込みます。カタカナのフリガナはひらがなに変換します。
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader
              title="取り込み内容の確認"
              sub={`登録可能 ${okRows.length}件／エラー ${checked.length - okRows.length}件`}
              action={
                <Button disabled={okRows.length === 0 || missingRequired.length > 0} onClick={runImport}>
                  <Upload size={16} />
                  {okRows.length}件を登録する
                </Button>
              }
            />
            {missingRequired.length > 0 && (
              <p className="mx-5 mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700">
                <CircleExclamationPoint size={15} />
                必須項目（{missingRequired.map((f) => f.label).join("・")}）の列を選択してください
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-[13px]">
                <thead>
                  <tr className="border-b border-line-2 bg-surface/60 text-left text-[11px] text-ink-3">
                    <th className="px-4 py-2.5 font-bold">判定</th>
                    <th className="px-3 py-2.5 font-bold">会員番号</th>
                    <th className="px-3 py-2.5 font-bold">氏名</th>
                    <th className="px-3 py-2.5 font-bold">メール</th>
                    <th className="px-3 py-2.5 font-bold">プラン（変換後）</th>
                    <th className="px-3 py-2.5 font-bold">ステータス</th>
                    <th className="px-4 py-2.5 font-bold">入会日</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-2">
                  {checked.map(({ r, errors, warns, status }, i) => (
                    <tr key={i} className={errors.length ? "bg-red-50/50" : ""}>
                      <td className="px-4 py-2.5">
                        {errors.length ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-red-600">
                            <CircleExclamationPoint size={14} />
                            {errors.join("・")}
                          </span>
                        ) : warns.length ? (
                          <span className="flex items-center gap-1 text-xs font-bold text-amber-700">
                            <TriangleExclamationPoint size={14} />
                            {warns.join("・")}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                            <CircleCheck size={14} />
                            OK
                          </span>
                        )}
                      </td>
                      <td className="font-en px-3 py-2.5 text-xs">{get(r, "memberNo") || "—"}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-bold">{get(r, "name")}</p>
                        <p className="text-[11px] text-ink-3">{kataToHira(get(r, "kana"))}</p>
                      </td>
                      <td className="px-3 py-2.5 text-xs">{get(r, "email")}</td>
                      <td className="px-3 py-2.5">{plans.find((p) => p.id === planMap[get(r, "plan")])?.name ?? "—"}</td>
                      <td className="px-3 py-2.5">
                        <Badge tone={status === "active" ? "green" : status === "suspended" ? "amber" : "gray"}>{status === "active" ? "有効" : status === "suspended" ? "休会中" : "退会"}</Badge>
                      </td>
                      <td className="tabular px-4 py-2.5 text-xs">{normDate(get(r, "joinedAt")) || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
