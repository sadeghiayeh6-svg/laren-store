import { createFileRoute } from "@tanstack/react-router";
import { listCategories, listProducts } from "@/lib/catalog.functions";
import { PageIntro } from "@/components/shell";
import { ShopBrowser } from "@/components/shop-browser";

export const Route = createFileRoute("/shop/")({
  loader: async () => {
    const [products, categories] = await Promise.all([listProducts(), listCategories()]);
    return { products, categories };
  },
  head: () => ({
    meta: [
      { title: "فروشگاه | گالری لارن" },
      { name: "description", content: "شلوار جین ترک و شلوار پارچه‌ای زنانه گالری لارن. سایز ۳۶ تا ۴۶." },
    ],
    links: [{ rel: "canonical", href: "/shop" }],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { products, categories } = Route.useLoaderData();
  return (
    <div>
      <PageIntro
        kicker="Turkish Denim Collection"
        title="فروشگاه گالری لارن"
        lede="دسته، سایز و رنگ را انتخاب کنید. اگر قیمت روی مدل ثبت نشده باشد، هنگام تأیید سفارش اعلام می‌شود."
      />
      <ShopBrowser products={products} categories={categories} />
    </div>
  );
}
