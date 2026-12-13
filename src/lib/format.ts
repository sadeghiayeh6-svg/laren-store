export function tomanLabel(value: number | null | undefined): string {
  if (value == null) return "استعلام از فروشگاه";
  return `${value.toLocaleString("fa-IR")} تومان`;
}

export function faNum(value: number): string {
  return value.toLocaleString("fa-IR");
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function normalizePhone(input: string): string | null {
  const digits = input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[^\d]/g, "");
  const local = digits.startsWith("98") ? `0${digits.slice(2)}` : digits;
  return /^09\d{9}$/.test(local) ? local : null;
}

export function normalizePostal(input: string): string | null {
  const digits = input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[^\d]/g, "");
  return /^\d{10}$/.test(digits) ? digits : null;
}

export function lineKey(variantId: number, colorFa: string, lengthLabel: string): string {
  return `${variantId}:${lengthLabel}:${colorFa.trim()}`;
}
