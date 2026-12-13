import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Category, Product } from "@/lib/types";

export function ShopBrowser({
  products,
  categories,
  initialCategory = "",
}: {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
}) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<"new" | "price-asc" | "price-desc">("new");

  const sizes = useMemo(
    () => [...new Set(products.flatMap((p) => p.variants.map((v) => v.size)))].sort(),
    [products],
  );
  const colors = useMemo(
    () => [...new Set(products.flatMap((p) => p.variants.map((v) => v.colorFa).filter(Boolean)))],
    [products],
  );

  const shown = useMemo(() => {
    const query = q.trim();
    let list = products.filter((p) => {
      if (category && p.categorySlug !== category) return false;
      if (query && !`${p.nameFa} ${p.nameEn} ${p.fitFa}`.includes(query)) return false;
      if (size && !p.variants.some((v) => v.size === size)) return false;
      if (color && !p.variants.some((v) => v.colorFa === color)) return false;
      if (onlyAvailable && !p.available) return false;
      return true;
    });
    if (sort === "price-asc") {
      list = [...list].sort((a, b) => (a.priceToman ?? Number.MAX_SAFE_INTEGER) - (b.priceToman ?? Number.MAX_SAFE_INTEGER));
    } else if (sort === "price-desc") {
      list = [...list].sort((a, b) => (b.priceToman ?? -1) - (a.priceToman ?? -1));
    } else {
      list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    }
    return list;
  }, [products, q, category, size, color, onlyAvailable, sort]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-3 border border-sand bg-foam p-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm">
          جستجو
          <input value={q} onChange={(e) => setQ(e.target.value)} className="mt-1 w-full border border-sand bg-paper px-3 py-3" />
        </label>
        <label className="text-sm">
          دسته
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full border border-sand bg-paper px-3 py-3">
            <option value="">همه</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.nameFa}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          سایز
          <select value={size} onChange={(e) => setSize(e.target.value)} className="mt-1 w-full border border-sand bg-paper px-3 py-3">
            <option value="">همه</option>
            {sizes.map((s) => (
              <option key={s} value={s}>{Number(s).toLocaleString("fa-IR")}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          رنگ مشخص
          <select value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 w-full border border-sand bg-paper px-3 py-3">
            <option value="">همه</option>
            {colors.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          مرتب‌سازی
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="mt-1 w-full border border-sand bg-paper px-3 py-3">
            <option value="new">تازه‌ها اول</option>
            <option value="price-asc">قیمت، از کم</option>
            <option value="price-desc">قیمت، از زیاد</option>
          </select>
        </label>
        <label className="flex items-end gap-2 pb-3 text-sm">
          <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />
          فقط مدل‌های قابل سفارش
        </label>
      </div>
      <p className="mt-4 text-sm text-ink/60">{shown.length.toLocaleString("fa-IR")} مدل</p>
      {shown.length === 0 ? (
        <p className="mt-8 text-sm leading-7">مدلی با این فیلتر پیدا نشد.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
          {shown.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
