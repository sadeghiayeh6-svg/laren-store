import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { optionalAuthMiddleware } from "@/lib/optional-auth";

async function roleOf(userId: string): Promise<string | null> {
  const sql = await getSql();
  const rows = await sql<{ role: string }>`select role from staff_roles where user_id = ${userId} limit 1`;
  return rows[0]?.role ?? null;
}

async function requireAdmin(userId: string) {
  const role = await roleOf(userId);
  if (role !== "super_admin" && role !== "store_manager") {
    throw new Error("دسترسی مدیریت ندارید.");
  }
  return role;
}

const productSchema = z.object({
  id: z.number().int().positive(),
  nameFa: z.string().trim().min(2).max(120),
  descriptionFa: z.string().trim().min(4).max(800),
  fabricFa: z.string().trim().max(80).default(""),
  fitFa: z.string().trim().max(80).default(""),
  lengthNoteFa: z.string().trim().max(80).default(""),
  priceToman: z.number().int().min(0).max(500_000_000).nullable(),
  available: z.boolean(),
  isNew: z.boolean(),
  image: z.string().max(1_800_000).default(""),
  stock: z.number().int().min(0).max(999).nullable(),
});

const createSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]{3,60}$/),
  nameFa: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionFa: z.string().trim().min(4).max(800),
  categorySlug: z.string().trim().min(2).max(40),
  sizes: z.array(z.string().regex(/^\d{2}$/)).min(1).max(8),
  priceToman: z.number().int().min(0).max(500_000_000).nullable(),
});

export const adminHome = createServerFn({ method: "GET" })
  .middleware([optionalAuthMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) return { state: "signed_out" as const };
    const sql = await getSql();
    const role = await roleOf(context.userId);
    const open = await sql<{ n: number }>`select count(*)::int as n from staff_roles where role = 'super_admin'`;
    if (!role) {
      return {
        state: "no_role" as const,
        userId: context.userId,
        canClaim: Number(open[0]?.n ?? 0) === 0,
      };
    }
    if (role !== "super_admin" && role !== "store_manager") {
      return { state: "no_role" as const, userId: context.userId, canClaim: false };
    }

    const products = await sql<{
      id: number;
      slug: string;
      name_fa: string;
      price_toman: number | null;
      available: boolean;
      is_new: boolean;
      description_fa: string;
      fabric_fa: string;
      fit_fa: string;
      length_note_fa: string;
      image: string;
      category_slug: string;
      stock: number | null;
    }>`
      select p.id, p.slug, p.name_fa, p.price_toman, p.available, p.is_new, p.description_fa,
        p.fabric_fa, p.fit_fa, p.length_note_fa, p.image, c.slug as category_slug,
        max(v.stock) as stock
      from products p
      join categories c on c.id = p.category_id
      left join product_variants v on v.product_id = p.id
      group by p.id, c.id
      order by p.sort, p.id
    `;

    const orders = await sql<{
      code: string;
      customer_name: string;
      phone: string;
      city: string;
      status: string;
      price_pending: boolean;
      subtotal_toman: number | null;
      created_at: string;
      fulfillment: string;
    }>`
      select code, customer_name, phone, city, status, price_pending, subtotal_toman, created_at, fulfillment
      from orders order by id desc limit 80
    `;

    const totals = await sql<{
      orders: number;
      pending_price: number;
      revenue: number;
      priced_orders: number;
    }>`
      select count(*)::int as orders,
        count(*) filter (where price_pending and status <> 'cancelled')::int as pending_price,
        coalesce(sum(subtotal_toman) filter (where not price_pending and status <> 'cancelled'), 0)::int as revenue,
        count(*) filter (where not price_pending and status <> 'cancelled')::int as priced_orders
      from orders
    `;

    const byDay = await sql<{ day: string; n: number; revenue: number }>`
      select to_char(created_at at time zone 'Asia/Tehran', 'YYYY-MM-DD') as day,
        count(*)::int as n,
        coalesce(sum(subtotal_toman) filter (where not price_pending and status <> 'cancelled'), 0)::int as revenue
      from orders
      where created_at > now() - interval '30 days'
      group by 1
      order by 1
    `;

    const low = await sql<{ name_fa: string; size_label: string; stock: number }>`
      select p.name_fa, v.size_label, v.stock
      from product_variants v
      join products p on p.id = v.product_id
      where v.stock is not null and v.stock <= 2
      order by v.stock, p.id
      limit 20
    `;

    const t = totals[0];
    const priced = Number(t?.priced_orders ?? 0);
    const revenue = Number(t?.revenue ?? 0);
    return {
      state: "ok" as const,
      role,
      userId: context.userId,
      products: products.map((p) => ({
        id: p.id,
        slug: p.slug,
        nameFa: p.name_fa,
        priceToman: p.price_toman == null ? null : Number(p.price_toman),
        available: p.available,
        isNew: p.is_new,
        descriptionFa: p.description_fa,
        fabricFa: p.fabric_fa,
        fitFa: p.fit_fa,
        lengthNoteFa: p.length_note_fa,
        image: p.image.startsWith("data:") ? "" : p.image,
        hasUpload: p.image.startsWith("data:"),
        categorySlug: p.category_slug,
        stock: p.stock == null ? null : Number(p.stock),
      })),
      orders: orders.map((o) => ({
        code: o.code,
        name: o.customer_name,
        phone: o.phone,
        city: o.city,
        status: o.status,
        pricePending: o.price_pending,
        subtotal: o.subtotal_toman == null ? null : Number(o.subtotal_toman),
        createdAt: o.created_at,
        fulfillment: o.fulfillment,
      })),
      stats: {
        orders: Number(t?.orders ?? 0),
        pendingPrice: Number(t?.pending_price ?? 0),
        revenue,
        average: priced ? Math.round(revenue / priced) : 0,
      },
      byDay: byDay.map((d) => ({ day: d.day, orders: Number(d.n), revenue: Number(d.revenue) })),
      lowStock: low.map((r) => ({ nameFa: r.name_fa, size: r.size_label, stock: Number(r.stock) })),
    };
  });

export const claimStore = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ user_id: string }>`
      insert into staff_roles (user_id, role)
      select ${context.userId}, 'super_admin'
      where not exists (select 1 from staff_roles where role = 'super_admin')
      returning user_id
    `;
    if (!rows[0]) throw new Error("مدیر فروشگاه قبلاً ثبت شده است.");
    await sql`insert into audit_logs (actor_id, action, detail) values (${context.userId}, 'claim', ${context.userId})`;
    return { ok: true as const };
  });

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => productSchema.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    if (data.image.startsWith("data:") && !data.image.startsWith("data:image/")) {
      throw new Error("فقط تصویر قابل بارگذاری است.");
    }
    const sql = await getSql();
    const imageSql = data.image
      ? sql`update products set
          name_fa = ${data.nameFa},
          description_fa = ${data.descriptionFa},
          fabric_fa = ${data.fabricFa},
          fit_fa = ${data.fitFa},
          length_note_fa = ${data.lengthNoteFa},
          price_toman = ${data.priceToman},
          available = ${data.available},
          is_new = ${data.isNew},
          image = ${data.image}
        where id = ${data.id}`
      : sql`update products set
          name_fa = ${data.nameFa},
          description_fa = ${data.descriptionFa},
          fabric_fa = ${data.fabricFa},
          fit_fa = ${data.fitFa},
          length_note_fa = ${data.lengthNoteFa},
          price_toman = ${data.priceToman},
          available = ${data.available},
          is_new = ${data.isNew}
        where id = ${data.id}`;
    await imageSql;
    await sql`update product_variants set stock = ${data.stock} where product_id = ${data.id}`;
    await sql`insert into audit_logs (actor_id, action, detail) values (${context.userId}, 'save_product', ${String(data.id)})`;
    return { ok: true as const };
  });

export const createProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => createSchema.parse(input))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    const sql = await getSql();
    const cats = await sql<{ id: number }>`select id from categories where slug = ${data.categorySlug} limit 1`;
    if (!cats[0]) throw new Error("دسته پیدا نشد.");
    const inserted = await sql<{ id: number }>`
      insert into products (slug, sku, name_fa, name_en, description_fa, category_id, price_toman, color_mode, available)
      values (
        ${data.slug}, ${`GL-${data.slug}`.slice(0, 24)}, ${data.nameFa}, ${data.nameEn},
        ${data.descriptionFa}, ${cats[0].id}, ${data.priceToman}, 'note', true
      )
      returning id
    `;
    const id = inserted[0]?.id;
    if (!id) throw new Error("مدل ثبت نشد.");
    for (const size of data.sizes) {
      await sql`
        insert into product_variants (product_id, size_label, color_fa, length_label, sku)
        values (${id}, ${size}, '', '', ${`GL-${data.slug}-${size}`})
      `;
    }
    return { ok: true as const };
  });

export const setOrderStatus = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) =>
    z.object({ code: z.string().min(4).max(20), status: z.enum(["placed", "confirmed", "cancelled"]) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    const sql = await getSql();
    await sql`update orders set status = ${data.status} where code = ${data.code}`;
    await sql`insert into audit_logs (actor_id, action, detail) values (${context.userId}, 'order_status', ${`${data.code}:${data.status}`})`;
    return { ok: true as const };
  });

export const saveSetting = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) =>
    z.object({
      gaMeasurementId: z.string().trim().max(24).default(""),
      shippingNote: z.string().trim().max(300),
    }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context.userId);
    if (data.gaMeasurementId && !/^G-[A-Z0-9]+$/.test(data.gaMeasurementId)) {
      throw new Error("شناسه گوگل آنالیتیکس معتبر نیست.");
    }
    const sql = await getSql();
    await sql`
      insert into shop_settings (key, value) values ('ga_measurement_id', ${data.gaMeasurementId})
      on conflict (key) do update set value = excluded.value
    `;
    await sql`
      insert into shop_settings (key, value) values ('shipping_note_fa', ${data.shippingNote})
      on conflict (key) do update set value = excluded.value
    `;
    return { ok: true as const };
  });
