import { normalizePhone, normalizePostal } from "@/lib/format";
import type { Sql } from "@/lib/db";

export type DraftLine = { variantId: number; qty: number; colorFa: string };

export type OrderDraft = {
  lines: DraftLine[];
  name: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  fulfillment: "delivery" | "pickup";
  note: string;
  userId: string | null;
};

export type PlacedOrder = {
  code: string;
  pricePending: boolean;
  subtotal: number | null;
  phone: string;
};

type VariantRow = {
  id: number;
  sku: string;
  size_label: string;
  color_fa: string;
  length_label: string;
  stock: number | null;
  active: boolean;
  product_active: boolean;
  available: boolean;
  price_toman: number | null;
  name_fa: string;
  slug: string;
  color_mode: string;
};

function makeCode(): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let body = "";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (const b of bytes) body += alphabet[b % alphabet.length];
  return `LG-${body}`;
}

export async function placeCodOrder(sql: Sql, draft: OrderDraft): Promise<PlacedOrder> {
  const name = draft.name.trim();
  const phone = normalizePhone(draft.phone);
  const province = draft.province.trim();
  const city = draft.city.trim();
  const address = draft.address.trim();
  const note = draft.note.trim().slice(0, 400);
  if (name.length < 3) throw new Error("نام را کامل بنویسید.");
  if (!phone) throw new Error("شماره موبایل معتبر نیست.");
  if (!province || !city) throw new Error("استان و شهر را مشخص کنید.");
  if (draft.fulfillment === "delivery") {
    if (address.length < 8) throw new Error("نشانی را کامل بنویسید.");
    if (!normalizePostal(draft.postalCode)) throw new Error("کد پستی باید ۱۰ رقم باشد.");
  }
  if (draft.lines.length < 1 || draft.lines.length > 12) throw new Error("سبد سفارش معتبر نیست.");

  const ids = draft.lines.map((l) => l.variantId);
  const rows = await sql<VariantRow>`
    select v.id, v.sku, v.size_label, v.color_fa, v.length_label, v.stock, v.active,
      p.active as product_active, p.available, p.price_toman, p.name_fa, p.slug, p.color_mode
    from product_variants v
    join products p on p.id = v.product_id
    where v.id = any(${ids}::int[])
  `;
  const byId = new Map(rows.map((r) => [r.id, r]));
  const items: Array<{
    variantId: number;
    qty: number;
    unit: number | null;
    nameFa: string;
    slug: string;
    size: string;
    color: string;
    length: string;
  }> = [];

  for (const line of draft.lines) {
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 4) {
      throw new Error("تعداد هر مدل بین ۱ تا ۴ است.");
    }
    const row = byId.get(line.variantId);
    if (!row || !row.active || !row.product_active || !row.available) {
      throw new Error("یکی از مدل‌ها دیگر قابل سفارش نیست.");
    }
    if (row.stock != null && row.stock < line.qty) {
      throw new Error(`موجودی سایز ${row.size_label} کافی نیست.`);
    }
    const color = row.color_mode === "choice" ? row.color_fa : line.colorFa.trim();
    if (!color) throw new Error("رنگ را مشخص کنید.");
    if (color.length > 40) throw new Error("نام رنگ طولانی است.");
    items.push({
      variantId: row.id,
      qty: line.qty,
      unit: row.price_toman == null ? null : Number(row.price_toman),
      nameFa: row.name_fa,
      slug: row.slug,
      size: row.size_label,
      color,
      length: row.length_label,
    });
  }

  const pricePending = items.some((i) => i.unit == null);
  const subtotal = pricePending ? null : items.reduce((sum, i) => sum + (i.unit ?? 0) * i.qty, 0);
  const code = makeCode();
  const postal = draft.fulfillment === "pickup" ? "" : normalizePostal(draft.postalCode)!;
  const payload = JSON.stringify(
    items.map((i) => ({
      variant_id: i.variantId,
      qty: i.qty,
      unit: i.unit,
      name_fa: i.nameFa,
      slug: i.slug,
      size_label: i.size,
      color_fa: i.color,
      length_label: i.length,
    })),
  );

  const placed = await sql<{ code: string }>`
    with upd as (
      update product_variants v
      set stock = v.stock - x.qty
      from json_to_recordset(${payload}::json) as x(variant_id int, qty int)
      where v.id = x.variant_id and v.stock is not null
      returning v.id
    ),
    ins as (
      insert into orders (
        code, user_id, customer_name, phone, province, city, address, postal_code,
        fulfillment, payment_method, status, price_pending, subtotal_toman, note
      )
      values (
        ${code}, ${draft.userId}, ${name}, ${phone}, ${province}, ${city}, ${address}, ${postal},
        ${draft.fulfillment}, 'cod', 'placed', ${pricePending}, ${subtotal}, ${note}
      )
      returning id, code
    ),
    items as (
      insert into order_items (
        order_id, variant_id, product_slug, name_fa, size_label, color_fa, length_label, qty, unit_price_toman
      )
      select ins.id, x.variant_id, x.slug, x.name_fa, x.size_label, x.color_fa, x.length_label, x.qty, x.unit
      from ins
      cross join json_to_recordset(${payload}::json) as x(
        variant_id int, qty int, unit int, name_fa text, slug text, size_label text, color_fa text, length_label text
      )
      returning order_id
    )
    select code from ins
  `;

  const saved = placed[0]?.code;
  if (!saved) throw new Error("ثبت سفارش انجام نشد. دوباره تلاش کنید.");
  return { code: saved, pricePending, subtotal, phone };
}
