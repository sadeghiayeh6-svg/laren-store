import { createFileRoute, Link } from "@tanstack/react-router";
import { listCategories, listProducts } from "@/lib/catalog.functions";
import { PageIntro } from "@/components/shell";
import { ShopBrowser } from "@/components/shop-browser";
import { business } from "@/lib/business";

export const Route = createFileRoute("/shop/$category")({
  loader: async ({ params }) => {
    const [products, categories] = await Promise.all([listProducts(), listCategories()]);
    const category = categories.find((c) => c.slug === params.category) ?? null;
    return { products, categories, category };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.category?.nameFa ?? "دسته"} | گالری لارن` },
      { name: "description", content: loaderData?.category?.blurbFa ?? "فروشگاه گالری لارن" },
    ],
    links: [{ rel: "canonical", href: `/shop/${loaderData?.category?.slug ?? ""}` }],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { products, categories, category } = Route.useLoaderData();
  if (!category) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">این دسته پیدا نشد</h1>
        <Link to="/shop" className="mt-6 inline-block underline">بازگشت به فروشگاه</Link>
      </div>
    );
  }
  return (
    <div>
      <PageIntro kicker="Gallery Laren" title={category.nameFa} lede={category.blurbFa} />
      {category.comingSoon ? (
        <div className="mx-auto max-w-2xl px-4 py-16 text-sm leading-8">
          <p>این دسته هنوز روی سایت نیست. مدل‌ها را در اینستاگرام ببینید.</p>
          <a className="mt-4 inline-block underline" href={business.instagram} target="_blank" rel="noreferrer">
            {business.instagramHandle}
          </a>
        </div>
      ) : (
        <ShopBrowser products={products} categories={categories} initialCategory={category.slug} />
      )}
    </div>
  );
}
