import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import type { Category, Product, Variant } from "@/lib/types";

function asVariants(value: unknown): Variant[] {
  const parsed = typeof value === "string" ? JSON.parse(value) : value;
  if (!Array.isArray(parsed)) return [];
  return parsed.map((row) => ({
    id: Number(row.id),
    size: String(row.size),
    colorFa: String(row.colorFa ?? ""),
    lengthLabel: String(row.lengthLabel ?? ""),
    sku: String(row.sku),
    stock: row.stock == null ? null : Number(row.stock),
  }));
}

type Raw = {
  id: number;
  slug: string;
  sku: string;
  name_fa: string;
  name_en: string;
  description_fa: string;
  category_slug: string;
  category_fa: string;
  fabric_fa: string;
  fit_fa: string;
  length_note_fa: string;
  color_mode: "choice" | "note";
  color_count: number | null;
  price_toman: number | null;
  is_new: boolean;
  available: boolean;
  image: string;
  variants: unknown;
};

function mapProduct(p: Raw): Product {
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    nameFa: p.name_fa,
    nameEn: p.name_en,
    descriptionFa: p.description_fa,
    categorySlug: p.category_slug,
    categoryFa: p.category_fa,
    fabricFa: p.fabric_fa,
    fitFa: p.fit_fa,
    lengthNoteFa: p.length_note_fa,
    colorMode: p.color_mode,
    colorCount: p.color_count == null ? null : Number(p.color_count),
    priceToman: p.price_toman == null ? null : Number(p.price_toman),
    isNew: p.is_new,
    available: p.available,
    image: p.image,
    variants: asVariants(p.variants),
  };
}

const productSelect = `
  select p.id, p.slug, p.sku, p.name_fa, p.name_en, p.description_fa,
    c.slug as category_slug, c.name_fa as category_fa,
    p.fabric_fa, p.fit_fa, p.length_note_fa, p.color_mode, p.color_count,
    p.price_toman, p.is_new, p.available, p.image,
    coalesce(json_agg(json_build_object(
      'id', v.id, 'size', v.size_label, 'colorFa', v.color_fa,
      'lengthLabel', v.length_label, 'sku', v.sku, 'stock', v.stock
    ) order by v.size_label, v.length_label, v.color_fa) filter (where v.id is not null), '[]'::json) as variants
  from products p
  join categories c on c.id = p.category_id
  left join product_variants v on v.product_id = p.id and v.active
`;

export async function readProducts(): Promise<Product[]> {
  const sql = await getSql();
  const list = await sql.query<Raw>(`${productSelect} group by p.id, c.id order by p.sort, p.id`);
  return list.map(mapProduct);
}

export const listProducts = createServerFn({ method: "GET" }).handler(async () => readProducts());

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const rows = await sql<{
    slug: string;
    name_fa: string;
    name_en: string;
    blurb_fa: string;
    coming_soon: boolean;
  }>`select slug, name_fa, name_en, blurb_fa, coming_soon from categories order by sort`;
  return rows.map(
    (c): Category => ({
      slug: c.slug,
      nameFa: c.name_fa,
      nameEn: c.name_en,
      blurbFa: c.blurb_fa,
      comingSoon: c.coming_soon,
    }),
  );
});

export const getProduct = createServerFn({ method: "GET" })
  .validator((input: unknown) => z.object({ slug: z.string().min(1).max(80) }).parse(input))
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql.query<Raw>(
      `${productSelect} where p.slug = $1 group by p.id, c.id`,
      [data.slug],
    );
    return rows[0] ? mapProduct(rows[0]) : null;
  });

export const publicSettings = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const rows = await sql<{ key: string; value: string }>`select key, value from shop_settings`;
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const ga = map.ga_measurement_id ?? "";
  return {
    gaMeasurementId: /^G-[A-Z0-9]+$/.test(ga) ? ga : "",
    shippingNote: map.shipping_note_fa || "",
  };
});
