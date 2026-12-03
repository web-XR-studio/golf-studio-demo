"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck, DoorOpen, KeyRound, Link2, RefreshCw, ShieldCheck, Trash, Zap } from "lucide-react";
import { fmtDate, fmtDateTime, minToTime, todayStr } from "@/lib/date";
import { cx } from "@/lib/format";
import { useNow } from "@/lib/hooks";
import { keyState, KEY_STATE_LABEL, type KeyState } from "@/lib/rules";
import { useStore } from "@/lib/store";
import { Badge, Card, CardHeader, Segmented } from "@/components/ui";
import { PageHeader } from "@/components/admin/shell";
import { StatTile } from "@/components/admin/charts";

export default function AkerunPage() {
  const keys = useStore((s) => s.keys);
  const reservations = useStore((s) => s.reservations);
  const members = useStore((s) => s.members);
  const settings = useStore((s) => s.settings);
  const logs = useStore((s) => s.logs);
  const now = useNow(15000);
  const today = todayStr();
  const [filter, setFilter] = useState<"all" | KeyState>("active");

  const withState = keys.map((k) => ({ k, st: keyState(k, now), r: reservations.find((r) => r.id === k.reservationId) }));
  const count = (s: KeyState) => withState.filter((x) => x.st === s).length;
  const todayKeys = withState.filter((x) => x.r?.date === today && x.st !== "revoked");
  const list = withState
    .filter((x) => (filter === "all" ? true : x.st === filter))
    .sort((a, b) => (filter === "expired" || filter === "revoked" ? b.k.validFrom.localeCompare(a.k.validFrom) : a.k.validFrom.localeCompare(b.k.validFrom)))
    .slice(0, 60);
  const akLogs = logs.filter((l) => l.source === "akerun").slice(0, 20);

  return (
    <div>
      <PageHeader title="入退室連携（Akerun）" desc="予約に合わせてAkerunの合鍵を自動で発行・削除します。店舗での手作業は不要です。" />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile label="現在解錠できるキー" value={count("active")} unit="件" icon={<KeyRound size={16} />} />
            <StatTile label="発行済み（有効期間前）" value={count("scheduled")} unit="件" icon={<KeyRound size={16} />} />
            <StatTile label="本日分のキー" value={todayKeys.length} unit="件" icon={<DoorOpen size={16} />} />
            <StatTile label="無効化したキー" value={count("revoked")} unit="件" icon={<Trash size={16} />} foot="キャンセル・ロック等" />
          </div>

          <Card>
            <CardHeader title="合鍵の一覧" sub="予約1件につき1つの合鍵を発行" icon={<KeyRound size={16} />} />
            <div className="border-b border-line-2 px-4 py-3">
              <Segmented
                size="sm"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "active", label: "解錠可能", count: count("active") },
                  { value: "scheduled", label: "有効期間前", count: count("scheduled") },
                  { value: "expired", label: "期限切れ" },
                  { value: "revoked", label: "無効化", count: count("revoked") },
                  { value: "all", label: "すべて" },
                ]}
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-[13px]">
                <thead>
                  <tr className="border-b border-line-2 bg-surface/60 text-left text-[11px] text-ink-3">
                    <th className="px-4 py-2.5 font-bold">会員</th>
                    <th className="px-3 py-2.5 font-bold">予約</th>
                    <th className="px-3 py-2.5 font-bold">キー有効期間</th>
                    <th className="px-3 py-2.5 font-bold">状態</th>
                    <th className="px-4 py-2.5 font-bold">発行／無効化</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-2">
                  {list.map(({ k, st, r }) => {
                    const m = members.find((x) => x.id === k.memberId);
                    return (
                      <tr key={k.id} className="hover:bg-surface/70">
                        <td className="px-4 py-2.5">
                          {m ? (
                            <Link href={`/admin/members/${m.id}`} className="font-bold hover:text-navy-700 hover:underline">
                              {m.name}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="tabular px-3 py-2.5 text-ink-2">{r ? `${fmtDate(r.date)} ${minToTime(r.start)} ブース${r.booth}` : "—"}</td>
                        <td className="tabular px-3 py-2.5">
                          {new Date(k.validFrom).toTimeString().slice(0, 5)}〜{new Date(k.validTo).toTimeString().slice(0, 5)}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge tone={st === "active" ? "green" : st === "scheduled" ? "blue" : st === "revoked" ? "red" : "gray"} icon={<KeyRound size={11} />}>
                            {KEY_STATE_LABEL[st]}
                          </Badge>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-ink-3">
                          {fmtDateTime(k.issuedAt)} 発行
                          {k.revokedAt && (
                            <span className="block text-red-600">
                              {fmtDateTime(k.revokedAt)} {k.revokeReason}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {list.length === 0 && <p className="px-5 py-8 text-center text-[13px] text-ink-3">該当するキーはありません</p>}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="連携状態" icon={<Link2 size={16} />} action={<Badge tone="green" icon={<CircleCheck size={11} />}>接続中（デモ）</Badge>} />
            <dl className="divide-y divide-line-2 px-5 text-[13px]">
              {[
                ["連携方式", "Akerun API（OAuth認証）"],
                ["対象ドア", "エントランス"],
                ["発行方式", "合鍵（URL・アプリ）"],
                ["キーの有効期間", `予約開始${settings.keyBeforeMin}分前〜終了${settings.keyAfterMin ? `${settings.keyAfterMin}分後` : "時刻"}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 py-2.5">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mx-5 mb-5 mt-2 space-y-2 rounded-xl bg-surface p-4 text-xs text-ink-2">
              <p className="font-bold text-ink">自動処理のルール</p>
              {[
                { icon: Zap, t: "予約確定 → 合鍵を発行" },
                { icon: RefreshCw, t: "予約変更 → 旧キーを削除し再発行" },
                { icon: Trash, t: "キャンセル・退会 → 合鍵を削除" },
                { icon: ShieldCheck, t: `未払いロック → ${settings.lockRevokesKeys ? "キーを一時停止（再決済で再発行）" : "キーは維持"}` },
              ].map((x) => (
                <p key={x.t} className="flex items-center gap-2">
                  <x.icon size={13} className="text-navy-600" />
                  {x.t}
                </p>
              ))}
            </div>
            <p className="px-5 pb-5 text-[11px] leading-relaxed text-ink-3">
              ※ 本番実装の前に、既存機器の型番・Akerunのご契約内容・API利用権限を確認し、最適な権限付与方式（合鍵URL／ICカード権限など）を確定します。
            </p>
          </Card>

          <Card>
            <CardHeader title="APIログ" sub="Akerun APIの呼び出し履歴" />
            <ul className="max-h-[480px] divide-y divide-line-2 overflow-y-auto">
              {akLogs.map((l) => (
                <li key={l.id} className="px-5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cx("font-en rounded px-1.5 text-[10px] font-bold", l.method === "DELETE" ? "bg-red-50 text-red-700" : "bg-navy-50 text-navy-700")}>{l.method}</span>
                    <span className="font-en text-[11px] text-ink-3">{l.endpoint}</span>
                    <span className="font-en ml-auto text-[10px] font-bold text-emerald-700">{l.status}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">{l.summary}</p>
                  <p className="text-[10px] text-ink-4">{fmtDateTime(l.at)}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
