import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { optionalAuthMiddleware } from "@/lib/optional-auth";
import { authMiddleware } from "@/lib/auth/middleware";
import { rateLimit } from "@/lib/rate-limit";
import { provinces } from "@/lib/business";
import { normalizePhone } from "@/lib/format";
import { placeCodOrder } from "@/lib/order-core";

const lineSchema = z.object({
  variantId: z.number().int().positive(),
  qty: z.number().int().min(1).max(4),
  colorFa: z.string().trim().max(40).default(""),
});

const placeSchema = z.object({
  lines: z.array(lineSchema).min(1).max(12),
  name: z.string().trim().min(3).max(80),
  phone: z.string().trim().min(10).max(20),
  province: z.string().trim().min(2).max(40),
  city: z.string().trim().min(2).max(40),
  address: z.string().trim().max(300).default(""),
  postalCode: z.string().trim().max(12).default(""),
  fulfillment: z.enum(["delivery", "pickup"]),
  note: z.string().trim().max(400).default(""),
  hp: z.string().max(0).optional().default(""),
});

export const placeOrder = createServerFn({ method: "POST" })
  .middleware([optionalAuthMiddleware])
  .validator((input: unknown) => placeSchema.parse(input))
  .handler(async ({ data, context }) => {
    // Without a real database, orders on Vercel would be lost.
    if (process.env.VERCEL && !process.env.DATABASE_URL?.trim()) {
      throw new Error("ثبت سفارش آنلاین فعلاً در دسترس نیست. لطفاً با فروشگاه تماس بگیرید.");
    }
    if (data.hp) throw new Error("ثبت سفارش انجام نشد.");
    if (!provinces.includes(data.province as (typeof provinces)[number])) {
      throw new Error("استان را از فهرست انتخاب کنید.");
    }
    const phone = normalizePhone(data.phone);
    if (!phone) throw new Error("شماره موبایل معتبر نیست.");
    if (!rateLimit(`order:${phone}`, 5, 60 * 60 * 1000)) {
      throw new Error("تعداد درخواست زیاد است. کمی بعد دوباره تلاش کنید.");
    }
    const sql = await getSql();
    try {
      return await placeCodOrder(sql, {
        lines: data.lines,
        name: data.name,
        phone,
        province: data.province,
        city: data.city,
        address: data.fulfillment === "pickup" ? data.address : data.address,
        postalCode: data.postalCode,
        fulfillment: data.fulfillment,
        note: data.note,
        userId: context.userId,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("variants_stock") || message.includes("check")) {
        throw new Error("موجودی یکی از سایزها کافی نیست.");
      }
      throw error;
    }
  });

const trackSchema = z.object({
  code: z.string().trim().min(4).max(20),
  phone: z.string().trim().min(10).max(20),
});

export const trackOrder = createServerFn({ method: "POST" })
  .middleware([optionalAuthMiddleware])
  .validator((input: unknown) => trackSchema.parse(input))
  .handler(async ({ data }) => {
    const phone = normalizePhone(data.phone);
    if (!phone) throw new Error("شماره موبایل معتبر نیست.");
    if (!rateLimit(`track:${phone}`, 20, 10 * 60 * 1000)) {
      throw new Error("تعداد درخواست زیاد است.");
    }
    const sql = await getSql();
    const orders = await sql<{
      id: number;
      code: string;
      status: string;
      fulfillment: string;
      price_pending: boolean;
      subtotal_toman: number | null;
      created_at: string;
      customer_name: string;
    }>`
      select id, code, status, fulfillment, price_pending, subtotal_toman, created_at, customer_name
      from orders
      where code = ${data.code.trim().toUpperCase()} and phone = ${phone}
      limit 1
    `;
    const order = orders[0];
    if (!order) return null;
    const items = await sql<{
      name_fa: string;
      size_label: string;
      color_fa: string;
      length_label: string;
      qty: number;
      unit_price_toman: number | null;
    }>`
      select name_fa, size_label, color_fa, length_label, qty, unit_price_toman
      from order_items where order_id = ${order.id} order by id
    `;
    return {
      code: order.code,
      status: order.status,
      fulfillment: order.fulfillment,
      pricePending: order.price_pending,
      subtotal: order.subtotal_toman == null ? null : Number(order.subtotal_toman),
      createdAt: order.created_at,
      name: order.customer_name,
      items: items.map((i) => ({
        nameFa: i.name_fa,
        size: i.size_label,
        colorFa: i.color_fa,
        lengthLabel: i.length_label,
        qty: i.qty,
        unitPrice: i.unit_price_toman == null ? null : Number(i.unit_price_toman),
      })),
    };
  });

export const myOrders = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{
      code: string;
      status: string;
      price_pending: boolean;
      subtotal_toman: number | null;
      created_at: string;
    }>`
      select code, status, price_pending, subtotal_toman, created_at
      from orders where user_id = ${context.userId}
      order by id desc
      limit 30
    `;
    return rows.map((r) => ({
      code: r.code,
      status: r.status,
      pricePending: r.price_pending,
      subtotal: r.subtotal_toman == null ? null : Number(r.subtotal_toman),
      createdAt: r.created_at,
    }));
  });
