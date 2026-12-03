import { addDays, firstOfNextMonth, isoAt, monthKey, todayStr, weekday, endOfMonth, addMonths, parseDate } from "./date";
import type {
  AkerunKey,
  LogEntry,
  Member,
  MemberRequest,
  Notice,
  Payment,
  Plan,
  Reservation,
  Settings,
  Slot,
} from "./types";

export const SEED_VERSION = 4;

export const DEFAULT_PLANS: Plan[] = [
  {
    id: "regular",
    name: "レギュラー",
    catch: "24時間いつでも練習できるスタンダードプラン",
    monthlyFee: 16500,
    maxConcurrent: 2,
    maxPerDay: 2,
    days: [0, 1, 2, 3, 4, 5, 6],
    timeFrom: 0,
    timeTo: 1440,
    lessonPerMonth: 0,
    active: true,
  },
  {
    id: "daytime",
    name: "デイタイム",
    catch: "平日の日中（6:00〜17:00）限定のお得なプラン",
    monthlyFee: 9900,
    maxConcurrent: 1,
    maxPerDay: 1,
    days: [1, 2, 3, 4, 5],
    timeFrom: 360,
    timeTo: 1020,
    lessonPerMonth: 0,
    active: true,
  },
  {
    id: "holiday",
    name: "ホリデー",
    catch: "土日に集中して練習したい方向けのプラン",
    monthlyFee: 8800,
    maxConcurrent: 1,
    maxPerDay: 2,
    days: [0, 6],
    timeFrom: 0,
    timeTo: 1440,
    lessonPerMonth: 0,
    active: true,
  },
  {
    id: "premium",
    name: "プレミアム",
    catch: "24時間利用＋プロのレッスン月4回付き",
    monthlyFee: 27500,
    maxConcurrent: 3,
    maxPerDay: 3,
    days: [0, 1, 2, 3, 4, 5, 6],
    timeFrom: 0,
    timeTo: 1440,
    lessonPerMonth: 4,
    active: true,
  },
];

export const DEFAULT_SETTINGS: Settings = {
  admissionFee: 11000,
  adminFee: 3300,
  suspendFee: 1100,
  keyBeforeMin: 10,
  keyAfterMin: 0,
  cancelDeadlineMin: 60,
  reserveDaysAhead: 14,
  lockRevokesKeys: true,
  studioName: "GOLF STUDIO 24",
};

export const BOOTHS = [1, 2, 3, 4];

/* ---------------- deterministic random ---------------- */
function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FAMILY: [string, string][] = [
  ["山本", "やまもと"], ["佐藤", "さとう"], ["高橋", "たかはし"], ["伊藤", "いとう"], ["鈴木", "すずき"],
  ["田中", "たなか"], ["渡辺", "わたなべ"], ["中村", "なかむら"], ["小林", "こばやし"], ["加藤", "かとう"],
  ["吉田", "よしだ"], ["山田", "やまだ"], ["佐々木", "ささき"], ["松本", "まつもと"], ["井上", "いのうえ"],
  ["木村", "きむら"], ["林", "はやし"], ["清水", "しみず"], ["山崎", "やまざき"], ["森", "もり"],
  ["池田", "いけだ"], ["橋本", "はしもと"], ["阿部", "あべ"], ["石川", "いしかわ"], ["前田", "まえだ"],
  ["藤田", "ふじた"], ["小川", "おがわ"], ["岡田", "おかだ"], ["後藤", "ごとう"], ["長谷川", "はせがわ"],
  ["近藤", "こんどう"], ["村上", "むらかみ"],
];
const MALE: [string, string][] = [
  ["大輔", "だいすけ"], ["翔太", "しょうた"], ["拓也", "たくや"], ["直樹", "なおき"], ["浩二", "こうじ"],
  ["隆", "たかし"], ["亮", "りょう"], ["和也", "かずや"], ["達也", "たつや"], ["剛", "つよし"],
  ["修", "おさむ"], ["悠斗", "ゆうと"], ["雄一", "ゆういち"], ["智也", "ともや"], ["博之", "ひろゆき"],
  ["俊介", "しゅんすけ"], ["健一", "けんいち"], ["正樹", "まさき"],
];
const FEMALE: [string, string][] = [
  ["陽子", "ようこ"], ["真由美", "まゆみ"], ["愛", "あい"], ["彩", "あや"], ["恵", "めぐみ"],
  ["由美", "ゆみ"], ["奈々", "なな"], ["麻衣", "まい"], ["千尋", "ちひろ"], ["香織", "かおり"],
];
const ROMAJI: Record<string, string> = {
  やまもと: "yamamoto", さとう: "sato", たかはし: "takahashi", いとう: "ito", すずき: "suzuki", たなか: "tanaka",
  わたなべ: "watanabe", なかむら: "nakamura", こばやし: "kobayashi", かとう: "kato", よしだ: "yoshida",
  やまだ: "yamada", ささき: "sasaki", まつもと: "matsumoto", いのうえ: "inoue", きむら: "kimura", はやし: "hayashi",
  しみず: "shimizu", やまざき: "yamazaki", もり: "mori", いけだ: "ikeda", はしもと: "hashimoto", あべ: "abe",
  いしかわ: "ishikawa", まえだ: "maeda", ふじた: "fujita", おがわ: "ogawa", おかだ: "okada", ごとう: "goto",
  はせがわ: "hasegawa", こんどう: "kondo", むらかみ: "murakami",
};

const BRANDS: Member["card"]["brand"][] = ["Visa", "Mastercard", "JCB", "AMEX"];

export function templateSlotsFor(date: string): Slot[] {
  const wd = weekday(date);
  const slots: Slot[] = [];
  for (const booth of BOOTHS) {
    for (let h = 0; h < 24; h++) {
      const start = h * 60;
      let type: Slot["type"] = "free";
      let title: string | undefined;
      let coach: string | undefined;
      if (booth === 4) {
        if (wd >= 1 && wd <= 5 && (h === 19 || h === 20)) {
          type = "lesson";
          title = "ワンポイントレッスン";
          coach = "田中コーチ";
        }
        if ((wd === 0 || wd === 6) && (h === 10 || h === 11)) {
          type = "lesson";
          title = "スイング診断レッスン";
          coach = "小林コーチ";
        }
      }
      slots.push({ id: `${date}-${booth}-${start}`, date, booth, start, end: start + 60, type, title, coach });
    }
  }
  return slots;
}

export interface SeedData {
  version: number;
  seededAt: string;
  plans: Plan[];
  settings: Settings;
  members: Member[];
  slots: Slot[];
  slotDates: string[];
  reservations: Reservation[];
  keys: AkerunKey[];
  payments: Payment[];
  requests: MemberRequest[];
  logs: LogEntry[];
  notices: Notice[];
  memberSeq: number;
}

export const PERSONAS = {
  main: "m_0001",
  daytime: "m_0002",
  locked: "m_0003",
  premium: "m_0004",
} as const;

export function createSeed(): SeedData {
  const rand = mulberry32(20261203);
  const ri = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];

  const today = todayStr();
  const now = new Date();
  const nowIso = now.toISOString();
  const thisMonth = monthKey(today);
  const settings = { ...DEFAULT_SETTINGS };
  const plans = DEFAULT_PLANS.map((p) => ({ ...p }));
  const planById = Object.fromEntries(plans.map((p) => [p.id, p]));

  /* ---------------- members ---------------- */
  const members: Member[] = [];
  const mk = (
    i: number,
    fam: [string, string],
    given: [string, string],
    gender: Member["gender"],
    planId: string,
    status: Member["status"],
    joinedDaysAgo: number,
    extra: Partial<Member> = {},
  ): Member => {
    const no = String(i).padStart(4, "0");
    const roma = ROMAJI[fam[1]] ?? "member";
    return {
      id: `m_${no}`,
      memberNo: `GS${no}`,
      name: `${fam[0]} ${given[0]}`,
      kana: `${fam[1]} ${given[1]}`,
      email: `${roma}.${no}@example.jp`,
      phone: `090-${String(ri(1000, 9999))}-${String(ri(1000, 9999))}`,
      birth: `${ri(1965, 2001)}-${String(ri(1, 12)).padStart(2, "0")}-${String(ri(1, 28)).padStart(2, "0")}`,
      gender,
      planId,
      status,
      joinedAt: addDays(today, -joinedDaysAgo),
      lineLinked: rand() > 0.25,
      card: { brand: pick(BRANDS), last4: String(ri(1000, 9999)), exp: `${String(ri(1, 12)).padStart(2, "0")}/${ri(27, 31)}`, valid: true },
      unpaidAmount: 0,
      cardReRegistered: false,
      source: "seed",
      ...extra,
    };
  };

  const firstOfThisMonth = `${thisMonth}-01`;

  members.push(
    mk(1, ["山本", "やまもと"], ["健太", "けんた"], "男性", "regular", "active", 174, {
      lineLinked: true,
      card: { brand: "Visa", last4: "4242", exp: "08/29", valid: true },
      email: "kenta.yamamoto@example.jp",
      phone: "090-1234-5678",
      birth: "1988-07-14",
    }),
    mk(2, ["佐藤", "さとう"], ["美咲", "みさき"], "女性", "daytime", "active", 96, {
      lineLinked: true,
      card: { brand: "JCB", last4: "3566", exp: "11/28", valid: true },
      email: "misaki.sato@example.jp",
    }),
    mk(3, ["高橋", "たかはし"], ["誠", "まこと"], "男性", "regular", "locked", 141, {
      lineLinked: false,
      card: { brand: "Mastercard", last4: "0341", exp: "10/26", valid: false },
      unpaidAmount: planById.regular.monthlyFee,
      lockedAt: isoAt(firstOfThisMonth, 3 * 60 + 2),
      email: "makoto.takahashi@example.jp",
      note: "12/1 継続課金エラー（カード有効期限切れの可能性）",
    }),
    mk(4, ["伊藤", "いとう"], ["さくら", "さくら"], "女性", "premium", "active", 203, {
      lineLinked: true,
      card: { brand: "Visa", last4: "1881", exp: "03/30", valid: true },
      email: "sakura.ito@example.jp",
    }),
  );

  const planPool = ["regular", "regular", "regular", "regular", "daytime", "daytime", "holiday", "holiday", "premium", "premium"];
  const TOTAL = 56;
  for (let i = 5; i <= TOTAL; i++) {
    const female = rand() < 0.3;
    const fam = pick(FAMILY);
    const given = female ? pick(FEMALE) : pick(MALE);
    let status: Member["status"] = "active";
    const extra: Partial<Member> = {};
    const planId = pick(planPool);
    if ([9, 21, 37].includes(i)) {
      status = "suspended";
      extra.suspendedFrom = `${addMonths(thisMonth, -1)}-01`;
    }
    if ([14, 29, 44].includes(i)) {
      status = "withdrawn";
      extra.withdrawnAt = endOfMonth(`${addMonths(thisMonth, -1)}-01`);
    }
    if (i === 17) {
      status = "locked";
      extra.unpaidAmount = planById[planId].monthlyFee;
      extra.lockedAt = isoAt(firstOfThisMonth, 3 * 60 + 2);
      extra.cardReRegistered = true;
      extra.card = { brand: "Visa", last4: "7710", exp: "05/30", valid: true, updatedAt: new Date(now.getTime() - 26 * 3600 * 1000).toISOString() };
      extra.note = "カード再登録済み。店舗にて未払い分の再決済待ち";
    }
    const joined = status === "withdrawn" ? ri(120, 250) : ri(8, 240);
    members.push(mk(i, fam, given, female ? "女性" : "男性", planId, status, joined, extra));
  }

  /* ---------------- payments ---------------- */
  const payments: Payment[] = [];
  let tx = 1000;
  const txId = () => `pi_3Q${(tx++).toString(36).toUpperCase()}${Math.floor(rand() * 1e8).toString(36).toUpperCase()}`;
  for (const m of members) {
    const plan = planById[m.planId];
    const joinIso = isoAt(m.joinedAt, ri(10 * 60, 21 * 60));
    payments.push({
      id: `pay_${payments.length + 1}`,
      memberId: m.id,
      at: joinIso,
      type: "initial",
      description: `入会時決済（入会金・事務手数料・初月会費／${plan.name}）`,
      amount: settings.admissionFee + settings.adminFee + plan.monthlyFee,
      status: "succeeded",
      txId: txId(),
    });
    let month = addMonths(monthKey(m.joinedAt), 1);
    while (month <= thisMonth) {
      const at = isoAt(`${month}-01`, 3 * 60);
      if (new Date(at) > now) break;
      if (m.withdrawnAt && `${month}-01` > m.withdrawnAt) break;
      const isSuspended = m.suspendedFrom && `${month}-01` >= m.suspendedFrom;
      const failed = m.status === "locked" && month === thisMonth;
      const [, mm] = month.split("-").map(Number);
      payments.push({
        id: `pay_${payments.length + 1}`,
        memberId: m.id,
        at,
        type: isSuspended ? "suspend_fee" : "monthly",
        description: isSuspended ? `${mm}月分 休会費` : `${mm}月分 月会費（${plan.name}）`,
        amount: isSuspended ? settings.suspendFee : plan.monthlyFee,
        status: failed ? "failed" : "succeeded",
        txId: txId(),
      });
      month = addMonths(month, 1);
    }
  }
  payments.sort((a, b) => a.at.localeCompare(b.at));

  /* ---------------- slots ---------------- */
  const slots: Slot[] = [];
  const slotDates: string[] = [];
  for (let d = -14; d <= settings.reserveDaysAhead + 7; d++) {
    const date = addDays(today, d);
    slotDates.push(date);
    slots.push(...templateSlotsFor(date));
  }
  // メンテナンス枠（ブロック）
  const maintDate = addDays(today, 5);
  const blockRange = (date: string, booth: number, start: number, end: number, title: string, note: string) => {
    for (let i = slots.length - 1; i >= 0; i--) {
      const s = slots[i];
      if (s.date === date && s.booth === booth && s.start < end && s.end > start) slots.splice(i, 1);
    }
    slots.push({ id: `${date}-${booth}-${start}-blk`, date, booth, start, end, type: "block", title, note });
  };
  blockRange(maintDate, 2, 13 * 60, 15 * 60, "メンテナンス", "シミュレーター定期点検");
  for (const b of BOOTHS) blockRange(addDays(today, 9), b, 3 * 60, 5 * 60, "館内清掃", "定期清掃（全ブース）");

  /* ---------------- reservations & keys ---------------- */
  const reservations: Reservation[] = [];
  const keys: AkerunKey[] = [];
  const taken = new Set<string>();
  const slotIndex = new Map(slots.map((s) => [s.id, s]));
  const perDay = new Map<string, number>();
  const future = new Map<string, number>();
  const lessonMonth = new Map<string, number>();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const addRes = (m: Member, s: Slot, createdOffsetH: number, cancelled = false) => {
    const id = `r_${reservations.length + 1}`;
    const keyId = `ak_${reservations.length + 1}`;
    const createdAt = new Date(new Date(isoAt(s.date, s.start)).getTime() - createdOffsetH * 3600 * 1000);
    const created = createdAt > now ? new Date(now.getTime() - ri(5, 2880) * 60000) : createdAt;
    reservations.push({
      id,
      memberId: m.id,
      slotId: s.id,
      date: s.date,
      booth: s.booth,
      start: s.start,
      end: s.end,
      type: s.type === "lesson" ? "lesson" : "free",
      status: cancelled ? "cancelled" : "confirmed",
      createdAt: created.toISOString(),
      cancelledAt: cancelled ? new Date(created.getTime() + 3600 * 1000).toISOString() : undefined,
      cancelledBy: cancelled ? "member" : undefined,
      keyId,
    });
    keys.push({
      id: keyId,
      reservationId: id,
      memberId: m.id,
      url: `https://akerun-key.example.jp/k/${Math.floor(rand() * 1e12).toString(36)}`,
      validFrom: new Date(new Date(isoAt(s.date, s.start)).getTime() - settings.keyBeforeMin * 60000).toISOString(),
      validTo: new Date(new Date(isoAt(s.date, s.end)).getTime() + settings.keyAfterMin * 60000).toISOString(),
      issuedAt: created.toISOString(),
      revokedAt: cancelled ? new Date(created.getTime() + 3600 * 1000).toISOString() : undefined,
      revokeReason: cancelled ? "会員による予約キャンセル" : undefined,
    });
    if (!cancelled) {
      taken.add(s.id);
      const dk = `${m.id}|${s.date}`;
      perDay.set(dk, (perDay.get(dk) ?? 0) + 1);
      const isFuture = s.date > today || (s.date === today && s.end > nowMin);
      if (isFuture) future.set(m.id, (future.get(m.id) ?? 0) + 1);
      if (s.type === "lesson") {
        const lk = `${m.id}|${monthKey(s.date)}`;
        lessonMonth.set(lk, (lessonMonth.get(lk) ?? 0) + 1);
      }
    }
  };

  // ペルソナの予約
  const main = members[0];
  const nextHour = Math.floor(nowMin / 60) + 2;
  const mainSlot = nextHour <= 22 ? slotIndex.get(`${today}-2-${nextHour * 60}`) : slotIndex.get(`${addDays(today, 1)}-2-${20 * 60}`);
  if (mainSlot) addRes(main, mainSlot, 30);
  // 過去の利用（山本さん）
  for (const d of [-2, -5, -9, -12]) {
    const s = slotIndex.get(`${addDays(today, d)}-${ri(1, 3)}-${ri(19, 22) * 60}`);
    if (s) addRes(main, s, 48);
  }
  // プレミアム会員のレッスン予約
  const premium = members[3];
  for (let d = 1; d <= 7; d++) {
    const date = addDays(today, d);
    const wd = weekday(date);
    const h = wd === 0 || wd === 6 ? 10 : 19;
    const s = slotIndex.get(`${date}-4-${h * 60}`);
    if (s && s.type === "lesson") {
      addRes(premium, s, 72);
      break;
    }
  }
  const premiumPast = slotIndex.get(`${addDays(today, -6)}-1-${7 * 60}`);
  if (premiumPast) addRes(premium, premiumPast, 24);
  // 未払いロック会員の過去の利用（ロック前）
  const lockedMember = members[2];
  for (const d of [-4, -9, -13]) {
    const s = slotIndex.get(`${addDays(today, d)}-3-${7 * 60}`);
    if (s && !taken.has(s.id)) addRes(lockedMember, s, 30);
  }

  const eligible = members.filter((m) => m.status === "active" || m.status === "locked");
  const canUse = (m: Member, s: Slot) => {
    const p = planById[m.planId];
    const wd = weekday(s.date);
    if (!p.days.includes(wd)) return false;
    if (s.start < p.timeFrom || s.end > p.timeTo) return false;
    if ((perDay.get(`${m.id}|${s.date}`) ?? 0) >= p.maxPerDay) return false;
    if (s.type === "lesson") {
      if (p.lessonPerMonth === 0) return false;
      if ((lessonMonth.get(`${m.id}|${monthKey(s.date)}`) ?? 0) >= p.lessonPerMonth) return false;
    }
    return true;
  };
  const hourWeight = (h: number) => {
    if (h >= 19 && h <= 22) return 0.62;
    if (h >= 17 && h <= 18) return 0.45;
    if (h >= 6 && h <= 9) return 0.3;
    if (h >= 10 && h <= 16) return 0.24;
    if (h === 23) return 0.2;
    return 0.04;
  };

  for (let d = -14; d <= 9; d++) {
    const date = addDays(today, d);
    const wd = weekday(date);
    const weekendBoost = wd === 0 || wd === 6 ? 1.35 : 1;
    const distanceFactor = d <= 0 ? 1 : d === 1 ? 0.8 : d <= 3 ? 0.5 : d <= 6 ? 0.28 : 0.12;
    const daySlots = slots.filter((s) => s.date === date && s.type !== "block");
    for (const s of daySlots) {
      if (taken.has(s.id)) continue;
      const h = Math.floor(s.start / 60);
      const isFuture = d > 0 || (d === 0 && s.end > nowMin);
      const prob = hourWeight(h) * (d <= 0 && !isFuture ? weekendBoost : weekendBoost * distanceFactor);
      if (rand() > prob) continue;
      for (let attempt = 0; attempt < 6; attempt++) {
        const m = pick(eligible);
        if (m.status === "locked" && isFuture) continue;
        if (!canUse(m, s)) continue;
        if (isFuture && (future.get(m.id) ?? 0) >= planById[m.planId].maxConcurrent) continue;
        if (`${m.joinedAt}` > date) continue;
        if (m.id === PERSONAS.main && isFuture) continue;
        if (m.id === PERSONAS.daytime && isFuture) continue;
        if (m.id === PERSONAS.premium && isFuture) continue;
        addRes(m, s, ri(2, 96), !isFuture && rand() < 0.04);
        break;
      }
    }
  }
  reservations.sort((a, b) => (a.date + String(a.start).padStart(4, "0")).localeCompare(b.date + String(b.start).padStart(4, "0")));

  /* ---------------- requests ---------------- */
  const nextFirst = firstOfNextMonth(today);
  const actives = members.filter((m) => m.status === "active" && !Object.values(PERSONAS).includes(m.id as never));
  const requests: MemberRequest[] = [
    {
      id: "req_1",
      memberId: (actives.find((m) => m.planId === "regular") ?? actives[0]).id,
      kind: "plan_change",
      status: "pending",
      createdAt: new Date(now.getTime() - 2 * 86400000).toISOString(),
      toPlanId: "premium",
      effectiveDate: nextFirst,
      reason: "レッスンも受けてみたいため",
    },
    {
      id: "req_2",
      memberId: (actives.find((m) => m.planId === "holiday") ?? actives[1]).id,
      kind: "suspend",
      status: "pending",
      createdAt: new Date(now.getTime() - 1 * 86400000 - 3 * 3600000).toISOString(),
      months: 2,
      effectiveDate: nextFirst,
      reason: "海外出張のため",
    },
    {
      id: "req_3",
      memberId: (actives.find((m) => m.planId === "daytime") ?? actives[2]).id,
      kind: "withdraw",
      status: "pending",
      createdAt: new Date(now.getTime() - 5 * 3600000).toISOString(),
      effectiveDate: endOfMonth(today),
      reason: "転居のため",
    },
    {
      id: "req_4",
      memberId: (actives.find((m) => m.planId === "premium") ?? actives[3]).id,
      kind: "plan_change",
      status: "approved",
      createdAt: new Date(now.getTime() - 20 * 86400000).toISOString(),
      processedAt: new Date(now.getTime() - 19 * 86400000).toISOString(),
      toPlanId: "premium",
      effectiveDate: firstOfThisMonth,
      reason: "",
    },
  ];

  /* ---------------- logs ---------------- */
  const logs: LogEntry[] = [];
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? id;
  const recentPays = payments.filter((p) => p.at <= nowIso).slice(-14);
  for (const p of recentPays) {
    logs.push({
      id: `log_p_${p.id}`,
      at: new Date(new Date(p.at).getTime() + 2000).toISOString(),
      source: "payment",
      method: "POST",
      endpoint: "/api/webhooks/payment",
      status: 200,
      summary:
        p.status === "failed"
          ? `invoice.payment_failed ― ${nameOf(p.memberId)} ${p.amount.toLocaleString()}円（会員を未払いロック）`
          : p.type === "initial"
            ? `checkout.session.completed ― ${nameOf(p.memberId)} ${p.amount.toLocaleString()}円`
            : `invoice.paid ― ${nameOf(p.memberId)} ${p.amount.toLocaleString()}円`,
    });
  }
  const recentRes = [...reservations].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-18);
  for (const r of recentRes) {
    logs.push({
      id: `log_a_${r.id}`,
      at: new Date(new Date(r.createdAt).getTime() + 1500).toISOString(),
      source: "akerun",
      method: "POST",
      endpoint: "/akerun/keys",
      status: 201,
      summary: `合鍵発行 ― ${nameOf(r.memberId)} ブース${r.booth} ${r.date.slice(5).replace("-", "/")} ${String(r.start / 60).padStart(2, "0")}:00 の${settings.keyBeforeMin}分前〜終了時刻`,
    });
    if (r.status === "cancelled" && r.cancelledAt) {
      logs.push({
        id: `log_d_${r.id}`,
        at: r.cancelledAt,
        source: "akerun",
        method: "DELETE",
        endpoint: "/akerun/keys/{id}",
        status: 204,
        summary: `合鍵削除 ― ${nameOf(r.memberId)}（予約キャンセル）`,
      });
    }
  }
  logs.sort((a, b) => b.at.localeCompare(a.at));

  /* ---------------- notices ---------------- */
  const md = (s: string) => {
    const d = parseDate(s);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };
  const notices: Notice[] = [
    {
      id: "n1",
      date: addDays(today, -1),
      title: `【${md(maintDate)}】ブース2 シミュレーター定期点検のお知らせ`,
      body: `${md(maintDate)} 13:00〜15:00 はブース2のシミュレーター点検のため、ご利用いただけません。その他のブースは通常通りご利用いただけます。`,
      tag: "メンテナンス",
    },
    {
      id: "n2",
      date: addDays(today, -4),
      title: "年末年始も24時間営業いたします",
      body: "12/31〜1/3も通常通り24時間ご利用いただけます。混雑が予想されるため、お早めのご予約をおすすめします。",
      tag: "お知らせ",
    },
    {
      id: "n3",
      date: addDays(today, -10),
      title: "お友だち紹介キャンペーン実施中",
      body: "ご紹介で入会されたお友だちの入会金が無料に。紹介者様には翌月会費から1,000円割引いたします。",
      tag: "キャンペーン",
    },
  ];

  return {
    version: SEED_VERSION,
    seededAt: nowIso,
    plans,
    settings,
    members,
    slots,
    slotDates,
    reservations,
    keys,
    payments,
    requests,
    logs,
    notices,
    memberSeq: TOTAL,
  };
}
