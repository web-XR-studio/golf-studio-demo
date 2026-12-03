"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CircleCheck,
  CreditCard,
  KeyRound,
  Lock,
  LockOpen,
  Mail,
  MessageCircle,
  Phone,
  Receipt,
  RefreshCw,
  SlidersHorizontal,
  TriangleExclamationPoint,
  Zap,
} from "lucide-react";
import { fmtDate, fmtDateTime, minToTime } from "@/lib/date";
import { brandLabel, cx, yen } from "@/lib/format";
import { useNow } from "@/lib/hooks";
import { daysLabel, isFutureRes, keyState, KEY_STATE_LABEL, STATUS_LABEL, timeBandLabel } from "@/lib/rules";
import { planOf, toast, useStore } from "@/lib/store";
import type { MemberStatus } from "@/lib/types";
import { Badge, Button, Card, CardHeader, KeyValue, Modal, PayBadge, Segmented, Select, StatusBadge, Textarea, useCloseOnHide } from "@/components/ui";

export default function MemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const members = useStore((s) => s.members);
  const plans = useStore((s) => s.plans);
  const reservations = useStore((s) => s.reservations);
  const payments = useStore((s) => s.payments);
  const keys = useStore((s) => s.keys);
  const requests = useStore((s) => s.requests);
  const retryCharge = useStore((s) => s.retryCharge);
  const simulatePaymentFailure = useStore((s) => s.simulatePaymentFailure);
  const setMemberStatus = useStore((s) => s.setMemberStatus);
  const changeMemberPlan = useStore((s) => s.changeMemberPlan);
  const updateMember = useStore((s) => s.updateMember);
  const cancelReservation = useStore((s) => s.cancelReservation);
  const now = useNow();
  const [tab, setTab] = useState<"reservations" | "payments" | "keys">("reservations");
  const [confirm, setConfirm] = useState<null | "retry" | "fail" | { status: MemberStatus }>(null);
  const [note, setNote] = useState<string | null>(null);
  useCloseOnHide(() => setConfirm(null));

  const m = members.find((x) => x.id === id);
  if (!m) {
    return (
      <div className="py-20 text-center">
        <p className="font-bold">会員が見つかりません</p>
        <Link href="/admin/members" className="mt-4 inline-block text-sm font-bold text-navy-700 underline">
          会員一覧へ戻る
        </Link>
      </div>
    );
  }
  const plan = planOf(plans, m.planId);
  const myRes = reservations.filter((r) => r.memberId === m.id).sort((a, b) => (b.date + String(b.start).padStart(4, "0")).localeCompare(a.date + String(a.start).padStart(4, "0")));
  const upcoming = myRes.filter((r) => r.status === "confirmed" && isFutureRes(r, now));
  const myPays = payments.filter((p) => p.memberId === m.id).sort((a, b) => b.at.localeCompare(a.at));
  const myKeys = keys.filter((k) => k.memberId === m.id).sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  const myReqs = requests.filter((r) => r.memberId === m.id);
  const totalPaid = myPays.filter((p) => p.status === "succeeded").reduce((a, p) => a + p.amount, 0);

  const doRetry = () => {
    const r = retryCharge(m.id);
    toast({ title: r.ok ? "再決済が完了しました" : "再決済に失敗しました", desc: r.message, tone: r.ok ? "success" : "error" });
    setConfirm(null);
  };

  return (
    <div>
      <Link href="/admin/members" className="inline-flex items-center gap-1 text-xs font-bold text-ink-3 hover:text-navy-700">
        <ArrowLeft size={14} />
        会員一覧
      </Link>

      {/* header */}
      <div className="mt-3 flex flex-col gap-4 rounded-xl bg-white p-5 shadow-card md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-navy-700 text-xl font-black text-white">{m.name.slice(0, 1)}</span>
          <div>
            <p className="text-xs text-ink-3">
              {m.kana}・<span className="font-en">{m.memberNo}</span>
            </p>
            <h1 className="flex flex-wrap items-center gap-2 text-xl font-black">
              {m.name}
              <StatusBadge status={m.status} />
              <PayBadge member={m} />
            </h1>
            <p className="mt-0.5 text-xs text-ink-3">
              {plan.name}プラン・入会 {fmtDate(m.joinedAt, true)}・累計決済 {yen(totalPaid)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {m.status === "locked" ? (
            <Button onClick={() => setConfirm("retry")}>
              <RefreshCw size={16} />
              未払い分を再決済
            </Button>
          ) : (
            m.status === "active" && (
              <Button variant="outline" onClick={() => setConfirm("fail")}>
                <Zap size={16} />
                決済エラーをシミュレート
              </Button>
            )
          )}
          <Select
            value=""
            onChange={(e) => e.target.value && setConfirm({ status: e.target.value as MemberStatus })}
            className="!h-10 w-auto min-w-40"
            aria-label="ステータス変更"
          >
            <option value="">ステータスを変更…</option>
            {(["active", "suspended", "withdrawn"] as MemberStatus[])
              .filter((s) => s !== m.status)
              .map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}にする
                </option>
              ))}
          </Select>
        </div>
      </div>

      {/* lock banner */}
      {m.status === "locked" && (
        <div className={cx("mt-4 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center", m.cardReRegistered ? "border-amber-200 bg-amber-50" : "border-red-200 bg-red-50")}>
          <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full", m.cardReRegistered ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-600")}>
            {m.cardReRegistered ? <RefreshCw size={18} /> : <Lock size={18} />}
          </span>
          <div className="flex-1 text-[13px]">
            <p className={cx("font-bold", m.cardReRegistered ? "text-amber-900" : "text-red-800")}>
              {m.cardReRegistered ? "会員がカードを再登録しました。未払い分を再決済できます。" : "月会費の決済に失敗したため、予約を自動停止しています。"}
            </p>
            <p className={cx("mt-0.5 text-xs", m.cardReRegistered ? "text-amber-800" : "text-red-700")}>
              未払い金額 <b>{yen(m.unpaidAmount)}</b>
              {m.lockedAt && `・ロック日時 ${fmtDateTime(m.lockedAt)}`}
              {m.card.updatedAt && m.cardReRegistered && `・カード更新 ${fmtDateTime(m.card.updatedAt)}`}
            </p>
          </div>
          {m.cardReRegistered ? (
            <Button onClick={() => setConfirm("retry")}>
              <RefreshCw size={16} />
              {yen(m.unpaidAmount)} を再決済
            </Button>
          ) : (
            <span className="text-xs font-bold text-red-700">会員のカード再登録待ち</span>
          )}
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[340px_1fr]">
        {/* left */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="基本情報" />
            <div className="px-5 pb-2">
              <KeyValue
                items={[
                  { k: <Mail size={14} />, v: m.email },
                  { k: <Phone size={14} />, v: m.phone },
                  { k: "生年月日", v: m.birth ? m.birth.replaceAll("-", "/") : "—" },
                  { k: "性別", v: m.gender },
                  {
                    k: <MessageCircle size={14} />,
                    v: m.lineLinked ? <span className="font-bold text-[#06C755]">LINE連携済み</span> : <span className="text-ink-3">未連携</span>,
                  },
                  { k: "登録経路", v: m.source === "import" ? "hacomonoから移行" : m.source === "app" ? "アプリから入会" : "既存会員" },
                ]}
              />
            </div>
          </Card>

          <Card>
            <CardHeader title="契約プラン" icon={<SlidersHorizontal size={16} />} />
            <div className="space-y-3 px-5 py-4">
              <Select
                value={m.planId}
                onChange={(e) => {
                  changeMemberPlan(m.id, e.target.value);
                  toast({ title: "プランを変更しました", desc: "次回の継続課金から新料金が適用されます", tone: "success" });
                }}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}（{yen(p.monthlyFee)}/月）
                  </option>
                ))}
              </Select>
              <ul className="space-y-1 text-xs text-ink-2">
                <li>・{daysLabel(plan.days)}／{timeBandLabel(plan)}</li>
                <li>
                  ・同時予約 {plan.maxConcurrent}枠／1日 {plan.maxPerDay}回
                </li>
                {plan.lessonPerMonth > 0 && <li>・レッスン 月{plan.lessonPerMonth}回</li>}
              </ul>
            </div>
          </Card>

          <Card>
            <CardHeader title="お支払い方法" icon={<CreditCard size={16} />} />
            <div className="px-5 py-4">
              <div className="flex items-center gap-3">
                <span className={cx("grid h-9 w-13 place-items-center rounded-md px-2 text-[9px] font-black text-white", m.card.valid ? "bg-navy-700" : "bg-red-500")}>{brandLabel(m.card.brand)}</span>
                <div>
                  <p className="font-en text-sm font-bold">•••• {m.card.last4}</p>
                  <p className={cx("text-[11px]", m.card.valid ? "text-ink-3" : "font-bold text-red-600")}>{m.card.valid ? `有効期限 ${m.card.exp}` : "決済不可（再登録が必要）"}</p>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-ink-3">カード番号は決済代行会社で保管され、本システムには下4桁のみ保存されます。</p>
            </div>
          </Card>

          <Card>
            <CardHeader title="店舗メモ" />
            <div className="px-5 py-4">
              <Textarea value={note ?? m.note ?? ""} onChange={(e) => setNote(e.target.value)} placeholder="会員に関するメモ（会員には表示されません）" />
              {note !== null && note !== (m.note ?? "") && (
                <Button
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    updateMember(m.id, { note });
                    setNote(null);
                    toast({ title: "メモを保存しました", tone: "success" });
                  }}
                >
                  保存
                </Button>
              )}
            </div>
          </Card>

          {myReqs.length > 0 && (
            <Card>
              <CardHeader title="申請履歴" />
              <ul className="divide-y divide-line-2">
                {myReqs.map((r) => (
                  <li key={r.id} className="flex items-center justify-between px-5 py-2.5 text-xs">
                    <span>
                      <b>{r.kind === "plan_change" ? "プラン変更" : r.kind === "suspend" ? "休会" : r.kind === "withdraw" ? "退会" : "復帰"}</b>
                      <span className="ml-2 text-ink-3">{fmtDateTime(r.createdAt)}</span>
                    </span>
                    <Badge tone={r.status === "pending" ? "sun" : r.status === "approved" ? "green" : "gray"}>{r.status === "pending" ? "未処理" : r.status === "approved" ? "承認済" : "却下"}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        {/* right */}
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-2 px-5 py-3">
            <Segmented
              size="sm"
              value={tab}
              onChange={setTab}
              options={[
                { value: "reservations", label: "予約履歴", count: myRes.length },
                { value: "payments", label: "決済履歴", count: myPays.length },
                { value: "keys", label: "入室キー", count: myKeys.length },
              ]}
            />
            <span className="text-xs text-ink-3">今後の予約 {upcoming.length}件</span>
          </div>
          <div className="overflow-x-auto">
            {tab === "reservations" && (
              <table className="w-full min-w-[560px] text-[13px]">
                <thead>
                  <tr className="border-b border-line-2 text-left text-[11px] text-ink-3">
                    <th className="px-5 py-2.5 font-bold">日時</th>
                    <th className="px-3 py-2.5 font-bold">ブース</th>
                    <th className="px-3 py-2.5 font-bold">種別</th>
                    <th className="px-3 py-2.5 font-bold">状態</th>
                    <th className="px-5 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-2">
                  {myRes.map((r) => {
                    const future = r.status === "confirmed" && isFutureRes(r, now);
                    return (
                      <tr key={r.id}>
                        <td className="tabular px-5 py-2.5">
                          {fmtDate(r.date)} {minToTime(r.start)}〜{minToTime(r.end)}
                        </td>
                        <td className="px-3 py-2.5">ブース{r.booth}</td>
                        <td className="px-3 py-2.5">
                          <Badge tone={r.type === "lesson" ? "sun" : "blue"}>{r.type === "lesson" ? "レッスン" : "フリー"}</Badge>
                        </td>
                        <td className="px-3 py-2.5">
                          {r.status === "cancelled" ? (
                            <Badge tone="gray">キャンセル（{r.cancelledBy === "admin" ? "店舗" : r.cancelledBy === "system" ? "自動" : "会員"}）</Badge>
                          ) : future ? (
                            <Badge tone="blue" icon={<CalendarDays size={11} />}>
                              予約中
                            </Badge>
                          ) : (
                            <Badge tone="green" icon={<CircleCheck size={11} />}>
                              利用済
                            </Badge>
                          )}
                        </td>
                        <td className="px-5 py-2.5 text-right">
                          {future && (
                            <button
                              onClick={() => {
                                cancelReservation(r.id, "admin");
                                toast({ title: "予約をキャンセルしました", desc: "入室キーを削除しました", tone: "success" });
                              }}
                              className="text-xs font-bold text-red-600 hover:underline"
                            >
                              キャンセル
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {tab === "payments" && (
              <table className="w-full min-w-[560px] text-[13px]">
                <thead>
                  <tr className="border-b border-line-2 text-left text-[11px] text-ink-3">
                    <th className="px-5 py-2.5 font-bold">日時</th>
                    <th className="px-3 py-2.5 font-bold">内容</th>
                    <th className="px-3 py-2.5 text-right font-bold">金額</th>
                    <th className="px-3 py-2.5 font-bold">結果</th>
                    <th className="px-5 py-2.5 font-bold">取引ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-2">
                  {myPays.map((p) => (
                    <tr key={p.id}>
                      <td className="tabular px-5 py-2.5 text-xs">{fmtDateTime(p.at)}</td>
                      <td className="px-3 py-2.5">{p.description}</td>
                      <td className="tabular px-3 py-2.5 text-right font-bold">{yen(p.amount)}</td>
                      <td className="px-3 py-2.5">{p.status === "failed" ? <Badge tone="red">失敗</Badge> : <Badge tone="green">成功</Badge>}</td>
                      <td className="font-en px-5 py-2.5 text-[11px] text-ink-3">{p.txId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tab === "keys" && (
              <table className="w-full min-w-[560px] text-[13px]">
                <thead>
                  <tr className="border-b border-line-2 text-left text-[11px] text-ink-3">
                    <th className="px-5 py-2.5 font-bold">有効期間</th>
                    <th className="px-3 py-2.5 font-bold">状態</th>
                    <th className="px-3 py-2.5 font-bold">発行日時</th>
                    <th className="px-5 py-2.5 font-bold">備考</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-2">
                  {myKeys.map((k) => {
                    const st = keyState(k, now);
                    return (
                      <tr key={k.id}>
                        <td className="tabular px-5 py-2.5">
                          {fmtDateTime(k.validFrom)}〜{new Date(k.validTo).toTimeString().slice(0, 5)}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge tone={st === "active" ? "green" : st === "scheduled" ? "blue" : st === "revoked" ? "red" : "gray"} icon={<KeyRound size={11} />}>
                            {KEY_STATE_LABEL[st]}
                          </Badge>
                        </td>
                        <td className="tabular px-3 py-2.5 text-xs">{fmtDateTime(k.issuedAt)}</td>
                        <td className="px-5 py-2.5 text-xs text-ink-3">{k.revokeReason ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>

      {/* confirm modals */}
      <Modal
        open={confirm === "retry"}
        onClose={() => setConfirm(null)}
        title="未払い分の再決済"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              やめる
            </Button>
            <Button onClick={doRetry}>
              <Receipt size={16} />
              {yen(m.unpaidAmount)} を決済する
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-2">
          登録カード（{m.card.brand} •••• {m.card.last4}）で未払い分 <b>{yen(m.unpaidAmount)}</b> を決済します。成功すると予約ロックを自動で解除し、停止中の入室キーを再発行します。
        </p>
        {!m.cardReRegistered && (
          <p className="mt-3 flex gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
            <TriangleExclamationPoint size={15} className="shrink-0" />
            会員がまだカードを再登録していません。現在のカードでは失敗する可能性があります。
          </p>
        )}
      </Modal>

      <Modal
        open={confirm === "fail"}
        onClose={() => setConfirm(null)}
        title="決済エラーのシミュレーション（デモ）"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              やめる
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                simulatePaymentFailure(m.id);
                toast({ title: "決済エラーを受信しました", desc: `${m.name}さんを未払いロックにしました`, tone: "error" });
                setConfirm(null);
              }}
            >
              <Zap size={16} />
              シミュレートする
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink-2">
          決済代行会社から「月会費の引き落とし失敗（invoice.payment_failed）」のWebhookを受信した場合の動きを再現します。
        </p>
        <ul className="mt-3 space-y-1 rounded-lg bg-surface p-3 text-xs text-ink-2">
          <li>・会員ステータスを「未払いロック中」に変更</li>
          <li>・新規予約を自動で停止</li>
          <li>・今後の予約の入室キーを一時停止（設定による）</li>
          <li>・会員アプリにカード再登録の案内を表示</li>
        </ul>
      </Modal>

      <Modal
        open={!!confirm && typeof confirm === "object"}
        onClose={() => setConfirm(null)}
        title="ステータスの変更"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              やめる
            </Button>
            <Button
              onClick={() => {
                if (confirm && typeof confirm === "object") {
                  setMemberStatus(m.id, confirm.status);
                  toast({ title: `ステータスを「${STATUS_LABEL[confirm.status]}」に変更しました`, tone: "success" });
                }
                setConfirm(null);
              }}
            >
              <LockOpen size={16} />
              変更する
            </Button>
          </>
        }
      >
        {confirm && typeof confirm === "object" && (
          <p className="text-[13px] leading-relaxed text-ink-2">
            {m.name}さんのステータスを「{STATUS_LABEL[m.status]}」から「<b>{STATUS_LABEL[confirm.status]}</b>」に変更します。
            {m.status === "locked" && confirm.status === "active" && " 未払い金額は回収済みとして扱われます（現金精算時など）。"}
          </p>
        )}
      </Modal>
    </div>
  );
}
