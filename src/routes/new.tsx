import { createFileRoute } from "@tanstack/react-router";
import { listProducts } from "@/lib/catalog.functions";
import { PageIntro } from "@/components/shell";
import { ProductCard } from "@/components/product-card";

export const Route = createFileRoute("/new")({
  loader: () => listProducts(),
  head: () => ({
    meta: [
      { title: "تازه‌ها | گالری لارن" },
      { name: "description", content: "مدل‌های تازه گالری لارن: کراپ بگ و فول بگ." },
    ],
  }),
  component: NewPage,
});

function NewPage() {
  const products = Route.useLoaderData().filter((p) => p.isNew);
  return (
    <div>
      <PageIntro kicker="New" title="تازه‌ها" lede="مدل‌هایی که فروشگاه به‌عنوان کالکشن جدید مشخص کرده است." />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-10 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </div>
  );
}
