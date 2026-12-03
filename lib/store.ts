"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { addDays, firstOfNextMonth, isoAt, monthKey, todayStr } from "./date";
import { canCancel, checkReservation, isFutureRes } from "./rules";
import { createSeed, SEED_VERSION, templateSlotsFor, type SeedData } from "./seed";
import { uid } from "./format";
import type {
  AkerunKey,
  Card,
  CheckoutSession,
  LogEntry,
  Member,
  MemberRequest,
  MemberStatus,
  Plan,
  Reservation,
  Settings,
  Slot,
} from "./types";

export interface DataState extends SeedData {
  currentMemberId: string | null;
  checkout: CheckoutSession | null;
}

export interface ImportRow {
  memberNo: string;
  name: string;
  kana: string;
  email: string;
  phone: string;
  planId: string;
  status: MemberStatus;
  joinedAt: string;
}

interface Actions {
  reset: () => void;
  ensureSlots: () => void;
  loginAs: (memberId: string | null) => void;
  startCheckout: (s: Omit<CheckoutSession, "id" | "createdAt">) => string;
  completeCheckout: (card: Card, cardNumber: string) => { ok: boolean; message?: string; returnTo?: string };
  cancelCheckout: () => void;
  reserve: (memberId: string, slotId: string) => { ok: boolean; reasons: string[]; reservation?: Reservation };
  changeReservation: (reservationId: string, slotId: string) => { ok: boolean; reasons: string[]; reservation?: Reservation };
  cancelReservation: (reservationId: string, by: "member" | "admin") => { ok: boolean; message?: string };
  submitRequest: (r: Omit<MemberRequest, "id" | "status" | "createdAt">) => void;
  withdrawRequest: (id: string) => void;
  processRequest: (id: string, approve: boolean) => void;
  simulatePaymentFailure: (memberId: string) => void;
  retryCharge: (memberId: string) => { ok: boolean; message: string };
  setMemberStatus: (memberId: string, status: MemberStatus) => void;
  changeMemberPlan: (memberId: string, planId: string) => void;
  updateMember: (memberId: string, patch: Partial<Member>) => void;
  addSlots: (slots: Omit<Slot, "id">[]) => { added: number; skipped: number };
  updateSlot: (id: string, patch: Partial<Slot>) => { ok: boolean; message?: string };
  deleteSlot: (id: string) => { ok: boolean; message?: string };
  addBlock: (date: string, booths: number[], start: number, end: number, note: string) => { ok: boolean; conflicts: number };
  removeBlock: (id: string) => void;
  updatePlan: (id: string, patch: Partial<Plan>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  importMembers: (rows: ImportRow[]) => number;
}

export type Store = DataState & Actions;

const memoryStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const nowIso = () => new Date().toISOString();

function log(s: DataState, entry: Omit<LogEntry, "id" | "at">): LogEntry[] {
  return [{ id: uid("log"), at: nowIso(), ...entry }, ...s.logs].slice(0, 300);
}

function issueKey(s: DataState, r: Reservation): AkerunKey {
  const start = new Date(isoAt(r.date, r.start)).getTime();
  const end = new Date(isoAt(r.date, r.end)).getTime();
  return {
    id: uid("ak"),
    reservationId: r.id,
    memberId: r.memberId,
    url: `https://akerun-key.example.jp/k/${Math.random().toString(36).slice(2, 12)}`,
    validFrom: new Date(start - s.settings.keyBeforeMin * 60000).toISOString(),
    validTo: new Date(end + s.settings.keyAfterMin * 60000).toISOString(),
    issuedAt: nowIso(),
  };
}

const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const md = (date: string) => date.slice(5).replace("-", "/");

const emptyData = (): DataState => ({
  version: 0,
  seededAt: "",
  plans: [],
  settings: {
    admissionFee: 0,
    adminFee: 0,
    suspendFee: 0,
    keyBeforeMin: 10,
    keyAfterMin: 0,
    cancelDeadlineMin: 60,
    reserveDaysAhead: 14,
    lockRevokesKeys: true,
    studioName: "",
  },
  members: [],
  slots: [],
  slotDates: [],
  reservations: [],
  keys: [],
  payments: [],
  requests: [],
  logs: [],
  notices: [],
  memberSeq: 0,
  currentMemberId: null,
  checkout: null,
});

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...emptyData(),

      reset: () => {
        set({ ...createSeed(), currentMemberId: null, checkout: null });
      },

      ensureSlots: () => {
        const s = get();
        if (!s.version) return;
        const today = todayStr();
        const have = new Set(s.slotDates);
        const add: Slot[] = [];
        const dates: string[] = [];
        for (let d = 0; d <= s.settings.reserveDaysAhead + 7; d++) {
          const date = addDays(today, d);
          if (!have.has(date)) {
            dates.push(date);
            add.push(...templateSlotsFor(date));
          }
        }
        if (add.length) set({ slots: [...s.slots, ...add], slotDates: [...s.slotDates, ...dates] });
      },

      loginAs: (memberId) => set({ currentMemberId: memberId }),

      startCheckout: (session) => {
        const id = uid("cs");
        set({ checkout: { ...session, id, createdAt: nowIso() } });
        return id;
      },

      cancelCheckout: () => set({ checkout: null }),

      completeCheckout: (card, cardNumber) => {
        const s = get();
        const cs = s.checkout;
        if (!cs) return { ok: false, message: "決済セッションが見つかりません。" };
        if (cardNumber.replace(/\s/g, "") === "4000000000000002") {
          return { ok: false, message: "カードが拒否されました。別のカードをお試しください。（テストカード：決済失敗）" };
        }
        const total = cs.lines.reduce((a, l) => a + l.amount, 0);
        if (cs.purpose === "signup" && cs.draft) {
          const seq = s.memberSeq + 1;
          const no = String(seq).padStart(4, "0");
          const plan = s.plans.find((p) => p.id === cs.draft!.planId)!;
          const member: Member = {
            id: `m_${no}`,
            memberNo: `GS${no}`,
            name: cs.draft.name,
            kana: cs.draft.kana,
            email: cs.draft.email,
            phone: cs.draft.phone,
            birth: cs.draft.birth,
            gender: cs.draft.gender,
            planId: cs.draft.planId,
            status: "active",
            joinedAt: todayStr(),
            lineLinked: cs.draft.lineLinked,
            card: { ...card, valid: true, updatedAt: nowIso() },
            unpaidAmount: 0,
            cardReRegistered: false,
            source: "app",
          };
          set({
            members: [...s.members, member],
            memberSeq: seq,
            currentMemberId: member.id,
            checkout: null,
            payments: [
              ...s.payments,
              {
                id: uid("pay"),
                memberId: member.id,
                at: nowIso(),
                type: "initial",
                description: `入会時決済（入会金・事務手数料・初月会費／${plan.name}）`,
                amount: total,
                status: "succeeded",
                txId: `pi_${Math.random().toString(36).slice(2, 14).toUpperCase()}`,
              },
            ],
            logs: log(s, {
              source: "payment",
              method: "POST",
              endpoint: "/api/webhooks/payment",
              status: 200,
              summary: `checkout.session.completed ― ${member.name} ${total.toLocaleString()}円（新規入会・継続課金を開始）`,
            }),
          });
          return { ok: true, returnTo: cs.returnTo };
        }
        if (cs.purpose === "card_update" && cs.memberId) {
          const m = s.members.find((x) => x.id === cs.memberId)!;
          set({
            members: s.members.map((x) =>
              x.id === m.id
                ? { ...x, card: { ...card, valid: true, updatedAt: nowIso() }, cardReRegistered: x.status === "locked" ? true : x.cardReRegistered }
                : x,
            ),
            checkout: null,
            logs: log(s, {
              source: "payment",
              method: "POST",
              endpoint: "/api/webhooks/payment",
              status: 200,
              summary: `setup_intent.succeeded ― ${m.name} カード情報を更新（${card.brand} •••• ${card.last4}）${m.status === "locked" ? "／店舗の再決済待ち" : ""}`,
            }),
          });
          return { ok: true, returnTo: cs.returnTo };
        }
        return { ok: false, message: "不明な決済セッションです。" };
      },

      reserve: (memberId, slotId) => {
        const s = get();
        const member = s.members.find((m) => m.id === memberId);
        const slot = s.slots.find((x) => x.id === slotId);
        if (!member || !slot) return { ok: false, reasons: ["枠が見つかりません。"] };
        const plan = s.plans.find((p) => p.id === member.planId)!;
        const res = checkReservation({ member, plan, slot, reservations: s.reservations, settings: s.settings });
        if (!res.ok) return res;
        const r: Reservation = {
          id: uid("r"),
          memberId,
          slotId,
          date: slot.date,
          booth: slot.booth,
          start: slot.start,
          end: slot.end,
          type: slot.type === "lesson" ? "lesson" : "free",
          status: "confirmed",
          createdAt: nowIso(),
        };
        const key = issueKey(s, r);
        r.keyId = key.id;
        set({
          reservations: [...s.reservations, r],
          keys: [...s.keys, key],
          logs: log(s, {
            source: "akerun",
            method: "POST",
            endpoint: "/akerun/keys",
            status: 201,
            summary: `合鍵発行 ― ${member.name} ブース${r.booth} ${md(r.date)} ${hhmm(r.start)}〜${hhmm(r.end)}（${s.settings.keyBeforeMin}分前から有効）`,
          }),
        });
        return { ok: true, reasons: [], reservation: r };
      },

      changeReservation: (reservationId, slotId) => {
        const s = get();
        const old = s.reservations.find((r) => r.id === reservationId);
        const slot = s.slots.find((x) => x.id === slotId);
        if (!old || !slot) return { ok: false, reasons: ["予約が見つかりません。"] };
        const member = s.members.find((m) => m.id === old.memberId)!;
        const plan = s.plans.find((p) => p.id === member.planId)!;
        const res = checkReservation({ member, plan, slot, reservations: s.reservations, settings: s.settings, excludeReservationId: old.id });
        if (!res.ok) return res;
        const r: Reservation = { ...old, slotId, date: slot.date, booth: slot.booth, start: slot.start, end: slot.end, type: slot.type === "lesson" ? "lesson" : "free" };
        const key = issueKey(s, r);
        r.keyId = key.id;
        const keys = s.keys.map((k) => (k.id === old.keyId ? { ...k, revokedAt: nowIso(), revokeReason: "予約変更による再発行" } : k));
        const s1 = { ...s, logs: log(s, { source: "akerun", method: "DELETE", endpoint: "/akerun/keys/{id}", status: 204, summary: `合鍵削除 ― ${member.name}（予約変更前の鍵）` }) };
        set({
          reservations: s.reservations.map((x) => (x.id === old.id ? r : x)),
          keys: [...keys, key],
          logs: log(s1, {
            source: "akerun",
            method: "POST",
            endpoint: "/akerun/keys",
            status: 201,
            summary: `合鍵再発行 ― ${member.name} ブース${r.booth} ${md(r.date)} ${hhmm(r.start)}〜${hhmm(r.end)}（予約変更）`,
          }),
        });
        return { ok: true, reasons: [], reservation: r };
      },

      cancelReservation: (reservationId, by) => {
        const s = get();
        const r = s.reservations.find((x) => x.id === reservationId);
        if (!r || r.status !== "confirmed") return { ok: false, message: "予約が見つかりません。" };
        if (by === "member" && !canCancel(r, s.settings)) {
          return { ok: false, message: `キャンセルは開始${s.settings.cancelDeadlineMin}分前までです。` };
        }
        const member = s.members.find((m) => m.id === r.memberId)!;
        set({
          reservations: s.reservations.map((x) => (x.id === r.id ? { ...x, status: "cancelled", cancelledAt: nowIso(), cancelledBy: by } : x)),
          keys: s.keys.map((k) => (k.id === r.keyId && !k.revokedAt ? { ...k, revokedAt: nowIso(), revokeReason: by === "admin" ? "店舗による予約キャンセル" : "会員による予約キャンセル" } : k)),
          logs: log(s, {
            source: "akerun",
            method: "DELETE",
            endpoint: "/akerun/keys/{id}",
            status: 204,
            summary: `合鍵削除 ― ${member.name} ブース${r.booth} ${md(r.date)} ${hhmm(r.start)}（${by === "admin" ? "店舗" : "会員"}によるキャンセル）`,
          }),
        });
        return { ok: true };
      },

      submitRequest: (r) => {
        const s = get();
        set({ requests: [{ ...r, id: uid("req"), status: "pending", createdAt: nowIso() }, ...s.requests] });
      },

      withdrawRequest: (id) => {
        const s = get();
        set({ requests: s.requests.filter((r) => r.id !== id) });
      },

      processRequest: (id, approve) => {
        const s = get();
        const req = s.requests.find((r) => r.id === id);
        if (!req) return;
        let members = s.members;
        let reservations = s.reservations;
        let keys = s.keys;
        let logs = s.logs;
        if (approve) {
          if (req.kind === "plan_change" && req.toPlanId) {
            members = members.map((m) => (m.id === req.memberId ? { ...m, planId: req.toPlanId! } : m));
            logs = log({ ...s, logs }, { source: "payment", method: "POST", endpoint: "/v1/subscriptions/{id}", status: 200, summary: `サブスクリプション更新 ― プラン変更（${req.effectiveDate} 適用）` });
          }
          if (req.kind === "suspend") {
            members = members.map((m) => (m.id === req.memberId ? { ...m, status: "suspended", suspendedFrom: req.effectiveDate } : m));
            logs = log({ ...s, logs }, { source: "payment", method: "POST", endpoint: "/v1/subscriptions/{id}", status: 200, summary: `サブスクリプション更新 ― 休会（休会費プランへ切替・${req.months ?? 1}か月）` });
          }
          if (req.kind === "resume") {
            members = members.map((m) => (m.id === req.memberId ? { ...m, status: "active", suspendedFrom: undefined } : m));
          }
          if (req.kind === "withdraw") {
            members = members.map((m) => (m.id === req.memberId ? { ...m, status: "withdrawn", withdrawnAt: req.effectiveDate } : m));
            const cancelIds = new Set(reservations.filter((r) => r.memberId === req.memberId && r.status === "confirmed" && isFutureRes(r)).map((r) => r.id));
            reservations = reservations.map((r) => (cancelIds.has(r.id) ? { ...r, status: "cancelled", cancelledAt: nowIso(), cancelledBy: "system" } : r));
            keys = keys.map((k) => (cancelIds.has(k.reservationId) && !k.revokedAt ? { ...k, revokedAt: nowIso(), revokeReason: "退会処理" } : k));
            logs = log({ ...s, logs }, { source: "payment", method: "DELETE", endpoint: "/v1/subscriptions/{id}", status: 200, summary: `サブスクリプション解約 ― ${req.effectiveDate} 付で継続課金を停止` });
          }
        }
        set({
          members,
          reservations,
          keys,
          logs,
          requests: s.requests.map((r) => (r.id === id ? { ...r, status: approve ? "approved" : "rejected", processedAt: nowIso() } : r)),
        });
      },

      simulatePaymentFailure: (memberId) => {
        const s = get();
        const m = s.members.find((x) => x.id === memberId);
        if (!m) return;
        const plan = s.plans.find((p) => p.id === m.planId)!;
        const month = Number(monthKey(todayStr()).slice(5));
        let keys = s.keys;
        let logs = log(s, {
          source: "payment",
          method: "POST",
          endpoint: "/api/webhooks/payment",
          status: 200,
          summary: `invoice.payment_failed ― ${m.name} ${plan.monthlyFee.toLocaleString()}円（会員を未払いロック）`,
        });
        if (s.settings.lockRevokesKeys) {
          const upcomingIds = new Set(s.reservations.filter((r) => r.memberId === m.id && r.status === "confirmed" && isFutureRes(r)).map((r) => r.id));
          if (upcomingIds.size) {
            keys = keys.map((k) => (upcomingIds.has(k.reservationId) && !k.revokedAt ? { ...k, revokedAt: nowIso(), revokeReason: "未払いロックによる一時停止" } : k));
            logs = log({ ...s, logs }, { source: "akerun", method: "DELETE", endpoint: "/akerun/keys/{id}", status: 204, summary: `合鍵停止 ― ${m.name} の予約${upcomingIds.size}件（未払いロック）` });
          }
        }
        set({
          members: s.members.map((x) =>
            x.id === m.id
              ? { ...x, status: "locked", unpaidAmount: x.unpaidAmount + plan.monthlyFee, lockedAt: nowIso(), card: { ...x.card, valid: false }, cardReRegistered: false }
              : x,
          ),
          payments: [
            ...s.payments,
            {
              id: uid("pay"),
              memberId: m.id,
              at: nowIso(),
              type: "monthly",
              description: `${month}月分 月会費（${plan.name}）`,
              amount: plan.monthlyFee,
              status: "failed",
              txId: `pi_${Math.random().toString(36).slice(2, 14).toUpperCase()}`,
            },
          ],
          keys,
          logs,
        });
      },

      retryCharge: (memberId) => {
        const s = get();
        const m = s.members.find((x) => x.id === memberId);
        if (!m) return { ok: false, message: "会員が見つかりません。" };
        if (m.unpaidAmount <= 0) return { ok: false, message: "未払い金額はありません。" };
        if (!m.card.valid) {
          set({
            payments: [
              ...s.payments,
              { id: uid("pay"), memberId: m.id, at: nowIso(), type: "retry", description: "未払い分 再決済", amount: m.unpaidAmount, status: "failed", txId: `pi_${Math.random().toString(36).slice(2, 14).toUpperCase()}` },
            ],
            logs: log(s, { source: "payment", method: "POST", endpoint: "/v1/invoices/{id}/pay", status: 402, summary: `再決済失敗 ― ${m.name}（カードが無効です。会員にカード再登録を依頼してください）` }),
          });
          return { ok: false, message: "カードが無効なため再決済に失敗しました。会員にカード再登録を依頼してください。" };
        }
        const amount = m.unpaidAmount;
        // 未払いロックで停止していた鍵を再発行
        const revokedByLock = s.keys.filter((k) => k.memberId === m.id && k.revokeReason === "未払いロックによる一時停止");
        const reIssue = s.reservations.filter((r) => revokedByLock.some((k) => k.reservationId === r.id) && r.status === "confirmed" && isFutureRes(r));
        const newKeys = reIssue.map((r) => issueKey(s, r));
        let logs = log(s, { source: "payment", method: "POST", endpoint: "/v1/invoices/{id}/pay", status: 200, summary: `再決済成功 ― ${m.name} ${amount.toLocaleString()}円（未払いロックを解除）` });
        if (newKeys.length) logs = log({ ...s, logs }, { source: "akerun", method: "POST", endpoint: "/akerun/keys", status: 201, summary: `合鍵再発行 ― ${m.name} の予約${newKeys.length}件（ロック解除）` });
        set({
          members: s.members.map((x) => (x.id === m.id ? { ...x, status: "active", unpaidAmount: 0, lockedAt: undefined, cardReRegistered: false, note: x.note } : x)),
          payments: [
            ...s.payments,
            { id: uid("pay"), memberId: m.id, at: nowIso(), type: "retry", description: "未払い分 再決済", amount, status: "succeeded", txId: `pi_${Math.random().toString(36).slice(2, 14).toUpperCase()}` },
          ],
          reservations: s.reservations.map((r) => {
            const k = newKeys.find((nk) => nk.reservationId === r.id);
            return k ? { ...r, keyId: k.id } : r;
          }),
          keys: [...s.keys, ...newKeys],
          logs,
        });
        return { ok: true, message: `${amount.toLocaleString()}円の再決済が完了し、予約ロックを解除しました。` };
      },

      setMemberStatus: (memberId, status) => {
        const s = get();
        set({
          members: s.members.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  status,
                  suspendedFrom: status === "suspended" ? todayStr() : m.suspendedFrom,
                  withdrawnAt: status === "withdrawn" ? todayStr() : m.withdrawnAt,
                  unpaidAmount: status === "active" ? 0 : m.unpaidAmount,
                  cardReRegistered: status === "active" ? false : m.cardReRegistered,
                }
              : m,
          ),
        });
      },

      changeMemberPlan: (memberId, planId) => {
        const s = get();
        set({ members: s.members.map((m) => (m.id === memberId ? { ...m, planId } : m)) });
      },

      updateMember: (memberId, patch) => {
        const s = get();
        set({ members: s.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)) });
      },

      addSlots: (slots) => {
        const s = get();
        const added: Slot[] = [];
        let skipped = 0;
        const all = [...s.slots];
        for (const ns of slots) {
          const clash = all.some((x) => x.date === ns.date && x.booth === ns.booth && x.start < ns.end && x.end > ns.start);
          if (clash) {
            skipped++;
            continue;
          }
          const slot = { ...ns, id: uid("slot") };
          all.push(slot);
          added.push(slot);
        }
        const dates = Array.from(new Set(added.map((x) => x.date))).filter((d) => !s.slotDates.includes(d));
        set({ slots: all, slotDates: [...s.slotDates, ...dates] });
        return { added: added.length, skipped };
      },

      updateSlot: (id, patch) => {
        const s = get();
        const booked = s.reservations.some((r) => r.slotId === id && r.status === "confirmed");
        if (booked && patch.type === "block") return { ok: false, message: "予約が入っている枠はブロックできません。先に予約をキャンセルしてください。" };
        set({ slots: s.slots.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
        return { ok: true };
      },

      deleteSlot: (id) => {
        const s = get();
        if (s.reservations.some((r) => r.slotId === id && r.status === "confirmed")) {
          return { ok: false, message: "予約が入っている枠は削除できません。先に予約をキャンセルしてください。" };
        }
        set({ slots: s.slots.filter((x) => x.id !== id) });
        return { ok: true };
      },

      addBlock: (date, booths, start, end, note) => {
        const s = get();
        const overlapping = s.slots.filter((x) => x.date === date && booths.includes(x.booth) && x.start < end && x.end > start);
        const ids = new Set(overlapping.map((x) => x.id));
        const conflicts = s.reservations.filter((r) => ids.has(r.slotId) && r.status === "confirmed").length;
        if (conflicts) return { ok: false, conflicts };
        const blocks: Slot[] = booths.map((b) => ({ id: uid("blk"), date, booth: b, start, end, type: "block", title: "メンテナンス", note }));
        set({ slots: [...s.slots.filter((x) => !ids.has(x.id)), ...blocks] });
        return { ok: true, conflicts: 0 };
      },

      removeBlock: (id) => {
        const s = get();
        const b = s.slots.find((x) => x.id === id);
        if (!b) return;
        const restored = templateSlotsFor(b.date).filter((t) => t.booth === b.booth && t.start >= b.start && t.end <= b.end);
        const rest = s.slots.filter((x) => x.id !== id);
        const ok = restored.filter((t) => !rest.some((x) => x.date === t.date && x.booth === t.booth && x.start < t.end && x.end > t.start));
        set({ slots: [...rest, ...ok.map((t) => ({ ...t, id: `${t.id}-r${Date.now().toString(36)}` }))] });
      },

      updatePlan: (id, patch) => {
        const s = get();
        set({ plans: s.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
      },

      updateSettings: (patch) => {
        const s = get();
        set({ settings: { ...s.settings, ...patch } });
      },

      importMembers: (rows) => {
        const s = get();
        let seq = s.memberSeq;
        const created: Member[] = rows.map((row) => {
          seq++;
          const no = String(seq).padStart(4, "0");
          return {
            id: `m_${no}`,
            memberNo: row.memberNo || `GS${no}`,
            name: row.name,
            kana: row.kana,
            email: row.email,
            phone: row.phone,
            birth: "",
            gender: "未回答",
            planId: row.planId,
            status: row.status,
            joinedAt: row.joinedAt || todayStr(),
            lineLinked: false,
            card: { brand: "Visa", last4: "----", exp: "--/--", valid: false },
            unpaidAmount: 0,
            cardReRegistered: false,
            source: "import",
            note: "hacomonoから移行。初回ログイン時にカード登録が必要",
          };
        });
        set({
          members: [...s.members, ...created],
          memberSeq: seq,
          logs: log(s, { source: "system", method: "POST", endpoint: "/admin/import/members", status: 200, summary: `会員CSVインポート ― ${created.length}件を登録` }),
        });
        return created.length;
      },
    }),
    {
      name: "gs24-demo",
      version: SEED_VERSION,
      storage: createJSONStorage(() => (typeof window === "undefined" ? memoryStorage : window.localStorage)),
      migrate: () => ({ ...createSeed(), currentMemberId: null, checkout: null }) as unknown as Store,
    },
  ),
);

/** ブラウザ起動時：初回はデモデータを生成し、予約枠を今日から先の分まで自動生成 */
if (typeof window !== "undefined") {
  const st = useStore.getState();
  if (!st.version || st.version !== SEED_VERSION) {
    useStore.setState({ ...createSeed(), currentMemberId: null, checkout: null });
  }
  useStore.getState().ensureSlots();
}

/* ---------------- toast ---------------- */
export interface Toast {
  id: string;
  title: string;
  desc?: string;
  tone: "success" | "error" | "info";
}

export const useToast = create<{ toasts: Toast[]; push: (t: Omit<Toast, "id">) => void; dismiss: (id: string) => void }>()((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = uid("t");
    set({ toasts: [...get().toasts, { ...t, id }] });
    setTimeout(() => set({ toasts: get().toasts.filter((x) => x.id !== id) }), 4200);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((x) => x.id !== id) }),
}));

export const toast = (t: Omit<Toast, "id">) => useToast.getState().push(t);

/* ---------------- selectors ---------------- */
export const planOf = (plans: Plan[], id: string) => plans.find((p) => p.id === id) ?? plans[0];

export function nextBillingDate(): string {
  return firstOfNextMonth(todayStr());
}
