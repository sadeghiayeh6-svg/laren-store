import { createFileRoute, Link } from "@tanstack/react-router";
import { getProduct, listProducts } from "@/lib/catalog.functions";
import { BuyBox } from "@/components/buy-box";
import { ProductCard } from "@/components/product-card";
import { business } from "@/lib/business";
import { tomanLabel } from "@/lib/format";
import { useCart } from "@/lib/cart-store";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const [product, all] = await Promise.all([getProduct({ data: { slug: params.slug } }), listProducts()]);
    const related = all.filter((p) => p.slug !== params.slug && p.categorySlug === product?.categorySlug).slice(0, 3);
    return { product, related };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    const title = p ? `${p.nameFa} | گالری لارن` : "مدل | گالری لارن";
    const description = p?.descriptionFa ?? "شلوار زنانه گالری لارن";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
      links: [{ rel: "canonical", href: `/products/${p?.slug ?? ""}` }],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  const wished = useCart((s) => s.wished);
  const toggleWish = useCart((s) => s.toggleWish);
  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">این مدل پیدا نشد</h1>
        <Link to="/shop" className="mt-6 inline-block underline">فروشگاه</Link>
      </div>
    );
  }
  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.nameFa,
    description: product.descriptionFa,
    sku: product.sku,
    brand: { "@type": "Brand", name: "گالری لارن" },
    image: product.image || undefined,
    ...(product.priceToman != null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "IRR",
            price: product.priceToman * 10,
            availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };
  return (
    <article className="mx-auto grid max-w-6xl gap-10 px-4 py-8 lg:grid-cols-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="bg-sand">
        {product.image ? (
          <img src={product.image} alt={product.nameFa} className="aspect-[3/4] w-full object-cover" />
        ) : (
          <div className="grid aspect-[3/4] place-items-center text-sm">عکس این مدل به‌زودی</div>
        )}
      </div>
      <div>
        <p className="text-sm text-denim">{product.categoryFa}</p>
        <h1 className="mt-2 text-3xl font-semibold">{product.nameFa}</h1>
        <button type="button" className="mt-3 text-sm underline" onClick={() => toggleWish(product.slug)}>
          {wished.includes(product.slug) ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
        </button>
        <p className="mt-1 font-display tracking-wide text-ink/60">{product.nameEn}</p>
        <p className="mt-4 text-sm leading-8">{product.descriptionFa}</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
          <div className="border border-sand p-3"><dt className="text-ink/50">مدل</dt><dd>{product.fitFa || "—"}</dd></div>
          <div className="border border-sand p-3"><dt className="text-ink/50">پارچه</dt><dd>{product.fabricFa || "—"}</dd></div>
          <div className="border border-sand p-3"><dt className="text-ink/50">قد</dt><dd>{product.lengthNoteFa || "—"}</dd></div>
          <div className="border border-sand p-3">
            <dt className="text-ink/50">سایز</dt>
            <dd>{sizes.map((s) => Number(s).toLocaleString("fa-IR")).join("، ")}</dd>
          </div>
        </dl>
        {product.colorCount ? (
          <p className="mt-4 text-sm">{product.colorCount.toLocaleString("fa-IR")} رنگ. رنگ را هنگام سفارش بنویسید.</p>
        ) : null}
        <div className="mt-6">
          <BuyBox product={product} />
        </div>
        <div className="mt-8 space-y-3 border-t border-sand pt-6 text-sm leading-7 text-ink/80">
          <p>سفارش آنلاین با پرداخت در محل، یا تماس با {business.phoneDisplay} و دایرکت اینستاگرام.</p>
          <p>امکان خرید اقساطی با اسنپ‌پی وجود دارد. شرایط را از فروشگاه بپرسید. پرداخت آنلاین سایت هنوز فعال نیست.</p>
          <p>
            تعویض: <Link to="/returns" className="underline">شرایط تعویض</Link>
            {" · "}
            <Link to="/fit-guide" className="underline">راهنمای سایز</Link>
          </p>
          <p>قیمت نمایشی: {tomanLabel(product.priceToman)}</p>
        </div>
      </div>
      {related.length > 0 ? (
        <section className="lg:col-span-2">
          <h2 className="text-xl font-semibold">مدل‌های دیگر</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
