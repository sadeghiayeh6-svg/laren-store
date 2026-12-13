import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { business } from "@/lib/business";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "درباره گالری لارن" },
      {
        name: "description",
        content: "گالری لارن فروشگاه تخصصی شلوار جین و شلوار پارچه‌ای زنانه با کالکشن دنیم ترک است.",
      },
    ],
  }),
  component: () => (
    <div>
      <PageIntro kicker="About" title="درباره گالری لارن" />
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-sm leading-8">
        <p>
          گالری لارن فروشگاه تخصصی شلوار جین و شلوار پارچه‌ای زنانه با کالکشن دنیم ترک است. شعبه اهواز در سیتی سنتر خلیج فارس همه روزه پذیرای شماست و شعبه تهران نیز به‌زودی معرفی می‌شود.
        </p>
        <p>Turkish Denim Collection؛ شلوارهای جین با پارچه و دوخت ترک.</p>
        <p>مدل‌ها: بالنی، واید لگ، فول بگ، کراپ بگ و بگ پارچه‌ای.</p>
        <p>سفارش از طریق سایت با پرداخت در محل، تماس، اینستاگرام، یا حضوری در شعبه اهواز. خرید اقساطی اسنپ‌پی با هماهنگی فروشگاه است.</p>
        <Link to="/shop" className="inline-flex min-h-11 items-center border border-ink px-5">مشاهده کالکشن</Link>
        <p className="text-ink/70">{business.ahvazAddress}</p>
      </div>
    </div>
  ),
});
