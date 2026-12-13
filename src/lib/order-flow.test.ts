import assert from "node:assert/strict";
import test from "node:test";
import { getSql } from "./db.ts";
import { placeCodOrder } from "./order-core.ts";
import { normalizePhone, normalizePostal, tomanLabel } from "./format.ts";

test("phone and postal normalize persian digits", () => {
  assert.equal(normalizePhone("۰۹۱۶۳۳۶۶۳۱۸"), "09163366318");
  assert.equal(normalizePostal("۱۲۳۴۵۶۷۸۹۰"), "1234567890");
  assert.equal(normalizePhone("123"), null);
});

test("unpublished price stays an inquiry label", () => {
  assert.equal(tomanLabel(null), "استعلام از فروشگاه");
  assert.match(tomanLabel(2500000), /تومان/);
});

test("cash on delivery order is stored and price stays pending", async () => {
  const sql = await getSql();
  const variants = await sql<{ id: number }>`
    select id from product_variants where sku like 'GL-CROP-%' order by id limit 1
  `;
  const variantId = variants[0]?.id;
  assert.ok(variantId);
  const placed = await placeCodOrder(sql, {
    lines: [{ variantId, qty: 1, colorFa: "سرمه‌ای" }],
    name: "آزمایش سفارش",
    phone: "09120000000",
    province: "خوزستان",
    city: "اهواز",
    address: "خیابان آزمایش، پلاک ۱",
    postalCode: "1234567890",
    fulfillment: "delivery",
    note: "",
    userId: null,
  });
  assert.match(placed.code, /^LG-/);
  assert.equal(placed.pricePending, true);
  assert.equal(placed.subtotal, null);
  const rows = await sql<{ payment_method: string; status: string }>`
    select payment_method, status from orders where code = ${placed.code}
  `;
  assert.equal(rows[0]?.payment_method, "cod");
  assert.equal(rows[0]?.status, "placed");
  const items = await sql<{ color_fa: string }>`
    select i.color_fa from order_items i
    join orders o on o.id = i.order_id
    where o.code = ${placed.code}
  `;
  assert.equal(items[0]?.color_fa, "سرمه‌ای");
});
