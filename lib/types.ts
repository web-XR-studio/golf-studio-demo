export type SlotType = "free" | "lesson" | "block";
export type MemberStatus = "active" | "suspended" | "withdrawn" | "locked";
export type ReservationStatus = "confirmed" | "cancelled";
export type PaymentType = "initial" | "monthly" | "retry" | "suspend_fee";
export type PaymentStatus = "succeeded" | "failed" | "refunded";
export type RequestKind = "plan_change" | "suspend" | "withdraw" | "resume";
export type RequestStatus = "pending" | "approved" | "rejected";

export interface Plan {
  id: string;
  name: string;
  catch: string;
  monthlyFee: number;
  /** 同時に保有できる未来の予約数 */
  maxConcurrent: number;
  /** 1日あたりの利用回数上限 */
  maxPerDay: number;
  /** 利用可能曜日 0=日 ... 6=土 */
  days: number[];
  /** 利用可能時間帯（分） */
  timeFrom: number;
  timeTo: number;
  /** 月あたりのレッスン予約可能回数（0=不可） */
  lessonPerMonth: number;
  active: boolean;
}

export interface Settings {
  admissionFee: number;
  adminFee: number;
  suspendFee: number;
  keyBeforeMin: number;
  keyAfterMin: number;
  cancelDeadlineMin: number;
  reserveDaysAhead: number;
  lockRevokesKeys: boolean;
  studioName: string;
}

export interface Card {
  brand: "Visa" | "Mastercard" | "JCB" | "AMEX";
  last4: string;
  exp: string;
  /** false の場合、次回の課金で失敗する（デモ用） */
  valid: boolean;
  updatedAt?: string;
}

export interface Member {
  id: string;
  memberNo: string;
  name: string;
  kana: string;
  email: string;
  phone: string;
  birth: string;
  gender: "男性" | "女性" | "その他" | "未回答";
  planId: string;
  status: MemberStatus;
  joinedAt: string;
  lineLinked: boolean;
  card: Card;
  unpaidAmount: number;
  /** 決済エラー後にカード再登録済み（店舗の再決済待ち） */
  cardReRegistered: boolean;
  lockedAt?: string;
  suspendedFrom?: string;
  withdrawnAt?: string;
  note?: string;
  source?: "app" | "import" | "seed";
}

export interface Slot {
  id: string;
  date: string;
  booth: number;
  start: number;
  end: number;
  type: SlotType;
  title?: string;
  coach?: string;
  note?: string;
}

export interface Reservation {
  id: string;
  memberId: string;
  slotId: string;
  date: string;
  booth: number;
  start: number;
  end: number;
  type: "free" | "lesson";
  status: ReservationStatus;
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: "member" | "admin" | "system";
  keyId?: string;
}

export interface AkerunKey {
  id: string;
  reservationId: string;
  memberId: string;
  url: string;
  validFrom: string;
  validTo: string;
  issuedAt: string;
  revokedAt?: string;
  revokeReason?: string;
}

export interface Payment {
  id: string;
  memberId: string;
  at: string;
  type: PaymentType;
  description: string;
  amount: number;
  status: PaymentStatus;
  txId: string;
}

export interface MemberRequest {
  id: string;
  memberId: string;
  kind: RequestKind;
  status: RequestStatus;
  createdAt: string;
  processedAt?: string;
  toPlanId?: string;
  months?: number;
  effectiveDate: string;
  reason?: string;
}

export interface LogEntry {
  id: string;
  at: string;
  source: "payment" | "akerun" | "system";
  method?: string;
  endpoint: string;
  status: number;
  summary: string;
}

export interface Notice {
  id: string;
  date: string;
  title: string;
  body: string;
  tag: "お知らせ" | "メンテナンス" | "キャンペーン";
}

export interface CheckoutSession {
  id: string;
  purpose: "signup" | "card_update";
  memberId?: string;
  draft?: SignupDraft;
  lines: { label: string; amount: number }[];
  createdAt: string;
  returnTo: string;
}

export interface SignupDraft {
  name: string;
  kana: string;
  email: string;
  phone: string;
  birth: string;
  gender: Member["gender"];
  planId: string;
  lineLinked: boolean;
}

export interface CheckResult {
  ok: boolean;
  reasons: string[];
}
