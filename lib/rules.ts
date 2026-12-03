import { WEEKDAYS, minToTime, monthKey, slotDate, weekday } from "./date";
import type { AkerunKey, CheckResult, Member, MemberStatus, Plan, Reservation, Settings, Slot } from "./types";

export const STATUS_LABEL: Record<MemberStatus, string> = {
  active: "有効",
  suspended: "休会中",
  withdrawn: "退会",
  locked: "未払いロック中",
};

export function isFutureRes(r: Pick<Reservation, "date" | "end">, now = new Date()): boolean {
  return slotDate(r.date, r.end) > now;
}

export function isUpcoming(r: Reservation, now = new Date()): boolean {
  return r.status === "confirmed" && isFutureRes(r, now);
}

export function daysLabel(days: number[]): string {
  const sorted = [...days].sort();
  if (sorted.length === 7) return "全曜日";
  if (sorted.join() === "1,2,3,4,5") return "平日（月〜金）";
  if (sorted.join() === "0,6") return "土日";
  return sorted.map((d) => WEEKDAYS[d]).join("・");
}

export function timeBandLabel(p: Pick<Plan, "timeFrom" | "timeTo">): string {
  if (p.timeFrom === 0 && p.timeTo === 1440) return "24時間";
  return `${minToTime(p.timeFrom)}〜${minToTime(p.timeTo)}`;
}

export interface ReserveContext {
  member: Member;
  plan: Plan;
  slot: Slot;
  reservations: Reservation[];
  settings: Settings;
  excludeReservationId?: string;
  now?: Date;
}

/** プラン別の予約制限・各種条件をまとめて判定 */
export function checkReservation(ctx: ReserveContext): CheckResult {
  const { member, plan, slot, reservations, settings, excludeReservationId } = ctx;
  const now = ctx.now ?? new Date();
  const reasons: string[] = [];

  if (member.status === "locked") reasons.push("月会費の決済エラーにより予約が停止されています。カード情報を再登録してください。");
  if (member.status === "suspended") reasons.push("休会中のため予約できません。");
  if (member.status === "withdrawn") reasons.push("退会済みのため予約できません。");

  if (slot.type === "block") reasons.push("メンテナンス中の枠です。");

  const start = slotDate(slot.date, slot.start);
  if (start <= now) reasons.push("受付が終了した枠です。");

  const limit = new Date(now);
  limit.setHours(0, 0, 0, 0);
  limit.setDate(limit.getDate() + settings.reserveDaysAhead + 1);
  if (start >= limit) reasons.push(`予約は${settings.reserveDaysAhead}日先までです。`);

  const others = reservations.filter((r) => r.status === "confirmed" && r.id !== excludeReservationId);

  if (others.some((r) => r.slotId === slot.id)) reasons.push("この枠はすでに予約されています。");

  const mine = others.filter((r) => r.memberId === member.id);

  if (!plan.days.includes(weekday(slot.date))) {
    reasons.push(`${plan.name}プランは${daysLabel(plan.days)}のみご利用いただけます。`);
  }
  if (slot.start < plan.timeFrom || slot.end > plan.timeTo) {
    reasons.push(`${plan.name}プランのご利用時間は ${timeBandLabel(plan)} です。`);
  }

  if (mine.some((r) => r.date === slot.date && r.start < slot.end && r.end > slot.start)) {
    reasons.push("同じ時間帯にすでに予約があります。");
  }

  const upcoming = mine.filter((r) => isFutureRes(r, now));
  if (upcoming.length >= plan.maxConcurrent) {
    reasons.push(`同時に予約できるのは${plan.maxConcurrent}枠までです（現在${upcoming.length}枠予約中）。`);
  }

  const sameDay = mine.filter((r) => r.date === slot.date);
  if (sameDay.length >= plan.maxPerDay) {
    reasons.push(`1日のご利用は${plan.maxPerDay}回までです。`);
  }

  if (slot.type === "lesson") {
    if (plan.lessonPerMonth === 0) {
      reasons.push("レッスン枠はレッスン付きプランの会員様のみ予約できます。");
    } else {
      const used = mine.filter((r) => r.type === "lesson" && monthKey(r.date) === monthKey(slot.date)).length;
      if (used >= plan.lessonPerMonth) reasons.push(`今月のレッスン予約は上限（${plan.lessonPerMonth}回）に達しています。`);
    }
  }

  return { ok: reasons.length === 0, reasons: Array.from(new Set(reasons)) };
}

/** 予約の「同時予約」「本日」「レッスン」利用状況 */
export function usageOf(memberId: string, plan: Plan, reservations: Reservation[], date: string, now = new Date()) {
  const mine = reservations.filter((r) => r.memberId === memberId && r.status === "confirmed");
  return {
    concurrent: mine.filter((r) => isFutureRes(r, now)).length,
    sameDay: mine.filter((r) => r.date === date).length,
    lessons: mine.filter((r) => r.type === "lesson" && monthKey(r.date) === monthKey(date)).length,
    plan,
  };
}

export type KeyState = "scheduled" | "active" | "expired" | "revoked";

export const KEY_STATE_LABEL: Record<KeyState, string> = {
  scheduled: "発行済み（有効期間前）",
  active: "解錠可能",
  expired: "期限切れ",
  revoked: "無効化済み",
};

export function keyState(k: AkerunKey, now = new Date()): KeyState {
  if (k.revokedAt) return "revoked";
  if (now < new Date(k.validFrom)) return "scheduled";
  if (now > new Date(k.validTo)) return "expired";
  return "active";
}

export function canCancel(r: Reservation, settings: Settings, now = new Date()): boolean {
  const start = slotDate(r.date, r.start);
  return start.getTime() - now.getTime() >= settings.cancelDeadlineMin * 60000;
}
