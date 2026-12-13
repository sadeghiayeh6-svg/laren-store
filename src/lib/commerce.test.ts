import assert from "node:assert/strict";
import test from "node:test";
import {
  applyDiscount,
  formatWhen,
  orderTotal,
  shippingToman,
  staffAllows,
  toJalali,
} from "./commerce.ts";

test("nowruz 2026 is 1 Farvardin 1405", () => {
  assert.deepEqual(toJalali(2026, 3, 21), [1405, 1, 1]);
});

test("nowruz 2025 is 1 Farvardin 1404", () => {
  assert.deepEqual(toJalali(2025, 3, 21), [1404, 1, 1]);
});

test("shipping uses sample city rates and free pickup", () => {
  assert.equal(shippingToman("pickup", "other"), 0);
  assert.equal(shippingToman("courier", "tehran"), 180_000);
  assert.equal(shippingToman("courier", "ahvaz"), 220_000);
  assert.equal(shippingToman("courier", "other"), 350_000);
});

test("percent discount respects minimum and never exceeds subtotal", () => {
  const rule = { code: "ATELIER15", kind: "percent" as const, amount: 15, minSubtotal: 8_000_000, active: true };
  assert.equal(applyDiscount(7_000_000, rule).reason, "min");
  assert.equal(applyDiscount(8_000_000, rule).discount, 1_200_000);
  assert.equal(applyDiscount(1000, { ...rule, minSubtotal: 0, kind: "fixed", amount: 5000 }).discount, 1000);
  assert.equal(applyDiscount(1000, { ...rule, active: false }).reason, "inactive");
});

test("order total never goes negative", () => {
  assert.equal(orderTotal(1_000_000, 400_000, 180_000), 780_000);
});

test("branch manager cannot see another branch or touch discounts", () => {
  assert.equal(staffAllows("branch_manager", "inventory", true), true);
  assert.equal(staffAllows("branch_manager", "inventory", false), false);
  assert.equal(staffAllows("branch_manager", "discounts", true), false);
  assert.equal(staffAllows("inventory_manager", "orders", true), false);
  assert.equal(staffAllows("store_manager", "staff", true), false);
  assert.equal(staffAllows("super_admin", "staff", false), true);
});

test("jalali formatting is used for fa", () => {
  const label = formatWhen("2026-03-21T12:00:00.000Z", "fa");
  assert.match(label, /1405/);
  assert.match(label, /فروردین/);
});
