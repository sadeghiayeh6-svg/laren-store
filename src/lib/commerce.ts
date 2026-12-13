export type Lang = "fa" | "en";

export type Role = "super_admin" | "store_manager" | "branch_manager" | "inventory_manager";

export type StaffAction =
  | "reports"
  | "orders"
  | "inventory"
  | "products"
  | "discounts"
  | "returns"
  | "customers"
  | "staff";

export type DiscountRule = {
  code: string;
  kind: "percent" | "fixed";
  amount: number;
  minSubtotal: number;
  active: boolean;
};

export const SAMPLE_SHIPPING = {
  tehranCourier: 180_000,
  ahvazCourier: 220_000,
  otherCourier: 350_000,
  pickup: 0,
} as const;

export function shippingToman(
  fulfillment: "pickup" | "courier",
  city: "tehran" | "ahvaz" | "other",
): number {
  if (fulfillment === "pickup") return SAMPLE_SHIPPING.pickup;
  if (city === "tehran") return SAMPLE_SHIPPING.tehranCourier;
  if (city === "ahvaz") return SAMPLE_SHIPPING.ahvazCourier;
  return SAMPLE_SHIPPING.otherCourier;
}

export function applyDiscount(
  subtotal: number,
  rule: DiscountRule | null,
): { discount: number; reason: "ok" | "missing" | "inactive" | "min" } {
  if (!rule) return { discount: 0, reason: "missing" };
  if (!rule.active) return { discount: 0, reason: "inactive" };
  if (subtotal < rule.minSubtotal) return { discount: 0, reason: "min" };
  const raw = rule.kind === "percent" ? Math.floor((subtotal * rule.amount) / 100) : rule.amount;
  return { discount: Math.min(subtotal, Math.max(0, raw)), reason: "ok" };
}

export function orderTotal(subtotal: number, discount: number, shipping: number): number {
  return Math.max(0, subtotal - discount) + Math.max(0, shipping);
}

export function staffAllows(
  role: Role,
  action: StaffAction,
  sameBranch: boolean,
): boolean {
  if (role === "super_admin") return true;
  if (role === "store_manager") return action !== "staff";
  if (role === "inventory_manager") return action === "inventory";
  if (role === "branch_manager") {
    if (action === "inventory" || action === "orders" || action === "returns") return sameBranch;
    return false;
  }
  return false;
}

const G_DAYS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

export function toJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    G_DAYS[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

const JALALI_MONTHS_FA = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export function formatWhen(iso: string, lang: Lang): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  if (lang === "en") {
    return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(d);
  }
  const [jy, jm, jd] = toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return `${jd} ${JALALI_MONTHS_FA[jm - 1]} ${jy}`;
}

export function formatToman(amount: number, lang: Lang): string {
  const n = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US").format(amount);
  return lang === "fa" ? `${n} تومان` : `${n} Toman`;
}
