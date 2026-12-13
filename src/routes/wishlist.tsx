import { createFileRoute, Link } from "@tanstack/react-router";
import { listProducts } from "@/lib/catalog.functions";
import { PageIntro } from "@/components/shell";
import { ProductCard } from "@/components/product-card";
import { useCart } from "@/lib/cart-store";

export const Route = createFileRoute("/wishlist")({
  loader: () => listProducts(),
  head: () => ({ meta: [{ title: "علاقه‌مندی‌ها | گالری لارن" }] }),
  component: WishPage,
});

function WishPage() {
  const products = Route.useLoaderData();
  const wished = useCart((s) => s.wished);
  const list = products.filter((p) => wished.includes(p.slug));
  return (
    <div>
      <PageIntro title="علاقه‌مندی‌ها" lede="این فهرست روی همین دستگاه ذخیره می‌شود." />
      <div className="mx-auto max-w-6xl px-4 py-8">
        {list.length === 0 ? (
          <p className="text-sm">چیزی ذخیره نشده. از صفحه مدل، قلب را بزنید. <Link to="/shop" className="underline">فروشگاه</Link></p>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {list.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
