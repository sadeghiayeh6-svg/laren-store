import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { business } from "@/lib/business";

const items = [
  ["چطور سفارش بدهم؟", "مدل، سایز و رنگ را انتخاب کنید، به سبد اضافه کنید و در صفحه ثبت سفارش نشانی را بنویسید. پرداخت فعلی، پرداخت در محل است."],
  ["قیمت‌ها کجاست؟", "اگر روی مدل «استعلام از فروشگاه» نوشته شده، قیمت هنوز در سایت ثبت نشده و پس از سفارش توسط فروشگاه اعلام می‌شود."],
  ["پرداخت آنلاین چرا نیست؟", "درگاه آنلاین هنوز فعال نشده است. مبلغی به‌صورت آنلاین گرفته نمی‌شود."],
  ["اسنپ‌پی چیست؟", "خرید اقساطی با اسنپ‌پی ممکن است. شرایط را از فروشگاه بپرسید. دکمه پرداخت اسنپ‌پی در سایت وجود ندارد."],
  ["سایزها چیست؟", "سایز اروپایی، معمولاً ۳۶ تا ۴۶. جدول راهنما تقریبی است."],
  ["شعبه تهران کجاست؟", "شعبه تهران به‌زودی است و نشانی آن اعلام نشده."],
];

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [{ title: "سوالات | گالری لارن" }] }),
  component: () => (
    <div>
      <PageIntro title="سوالات" />
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        {items.map(([q, a]) => (
          <article key={q} className="border-b border-sand pb-4">
            <h2 className="font-medium">{q}</h2>
            <p className="mt-2 text-sm leading-7 text-ink/80">{a}</p>
          </article>
        ))}
        <p className="text-sm">تماس: <a className="underline" href={`tel:${business.phone}`}><span dir="ltr">{business.phoneDisplay}</span></a></p>
      </div>
    </div>
  ),
});
