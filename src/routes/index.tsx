import { createFileRoute, Link } from "@tanstack/react-router";
import { listCategories, listProducts } from "@/lib/catalog.functions";
import { ProductCard } from "@/components/product-card";
import { business } from "@/lib/business";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [products, categories] = await Promise.all([listProducts(), listCategories()]);
    return { products, categories };
  },
  head: () => ({
    meta: [
      { title: "گالری لارن | شلوار جین ترک زنانه" },
      {
        name: "description",
        content:
          "گالری لارن، کالکشن شلوار جین ترک زنانه و شلوار پارچه‌ای؛ بالنی، واید لگ، فول بگ و کراپ بگ. سفارش آنلاین و حضوری در اهواز.",
      },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

function Home() {
  const { products, categories } = Route.useLoaderData();
  const fresh = products.filter((p) => p.isNew);
  return (
    <div>
      <section className="relative min-h-[78vh] bg-ink text-paper">
        <img
          src="/media/catalog/lookbook.jpg"
          alt="شلوار واید لگ گالری لارن"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-ink/10" />
        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-6xl items-end px-4 pb-12">
          <div className="rise max-w-xl">
            <p className="font-display tracking-widest text-gold">Turkish Denim Collection</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-6xl">شلوار جین و پارچه‌ای زنانه</h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-paper/85 sm:text-base">
              بالنی، واید لگ، فول بگ و کراپ بگ در سایز ۳۶ تا ۴۶. سفارش آنلاین و حضوری در سیتی سنتر خلیج فارس، اهواز.
            </p>
            <Link to="/shop" className="mt-6 inline-flex min-h-12 items-center bg-paper px-6 text-ink">
              مشاهده فروشگاه
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold">کالکشن جدید</h2>
          <Link to="/new" className="text-sm text-denim">همه تازه‌ها</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {(fresh.length ? fresh : products.slice(0, 3)).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section className="border-y border-sand bg-foam">
        <div className="mx-auto grid max-w-6xl gap-px bg-sand sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c) => (
            <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} className="bg-foam p-6 hover:bg-paper">
              <h3 className="text-lg font-medium">{c.nameFa}</h3>
              <p className="mt-2 text-sm leading-7 text-ink/70">{c.blurbFa}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 lg:grid-cols-2">
        <img src="/media/catalog/wide-leg.jpg" alt="شلوار جین واید لگ" className="aspect-[3/4] w-full object-cover" />
        <div>
          <p className="font-display tracking-widest text-gold">Gallery Laren</p>
          <h2 className="mt-3 text-3xl font-semibold">دنیم ترک، برای هر روز</h2>
          <p className="mt-4 text-sm leading-8 text-ink/80">
            گالری لارن فروشگاه تخصصی شلوار جین و شلوار پارچه‌ای زنانه است. شعبه اهواز در سیتی سنتر خلیج فارس همه روزه باز است
            و شعبه تهران به‌زودی معرفی می‌شود.
          </p>
          <Link to="/about" className="mt-6 inline-flex min-h-11 items-center border border-ink px-5 text-sm">
            درباره گالری لارن
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-8 md:grid-cols-2">
        <article className="border border-sand bg-foam p-6">
          <h2 className="text-xl font-semibold">شعبه اهواز</h2>
          <p className="mt-3 text-sm leading-7">{business.ahvazAddress}</p>
          <p className="mt-2 text-sm text-denim">{business.ahvazHours}</p>
          <a href={`tel:${business.phone}`} className="mt-4 inline-block text-sm underline">
            <span dir="ltr">{business.phoneDisplay}</span>
          </a>
        </article>
        <article className="border border-sand p-6">
          <h2 className="text-xl font-semibold">{business.tehranStatus}</h2>
          <p className="mt-3 text-sm leading-7 text-ink/70">
            نشانی و تلفن شعبه تهران هنوز اعلام نشده است. به محض مشخص شدن، همین‌جا قرار می‌گیرد.
          </p>
        </article>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold">اینستاگرام</h2>
          <a href={business.instagram} target="_blank" rel="noreferrer" className="text-sm text-denim">
            {business.instagramHandle}
          </a>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {["/media/catalog/balloon.jpg", "/media/catalog/cropped-bag.jpg", "/media/catalog/bag-satron.jpg", "/media/catalog/full-bag.jpg"].map(
            (src) => (
              <a key={src} href={business.instagram} target="_blank" rel="noreferrer">
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              </a>
            ),
          )}
        </div>
        <p className="mt-4 text-sm leading-7 text-ink/70">
          رنگ‌ها و مدل‌های تازه‌تر را در اینستاگرام ببینید و برای سفارش دایرکت بدهید.
        </p>
      </section>
    </div>
  );
}
