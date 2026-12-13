import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { useCart } from "@/lib/cart-store";
import { tomanLabel } from "@/lib/format";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "سبد خرید | گالری لارن" }] }),
  component: CartPage,
});

function CartPage() {
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const pending = lines.some((l) => l.unitPrice == null);
  const subtotal = pending ? null : lines.reduce((s, l) => s + (l.unitPrice ?? 0) * l.qty, 0);

  return (
    <div>
      <PageIntro title="سبد خرید" />
      <div className="mx-auto max-w-3xl px-4 py-8">
        {lines.length === 0 ? (
          <p className="text-sm">
            سبد خالی است. <Link to="/shop" className="underline">ادامه خرید</Link>
          </p>
        ) : (
          <div className="space-y-6">
            {lines.map((l) => (
              <div key={l.key} className="flex gap-4 border-b border-sand pb-4">
                <div className="size-24 shrink-0 bg-sand">
                  {l.image ? <img src={l.image} alt="" className="size-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to="/products/$slug" params={{ slug: l.slug }} className="font-medium">{l.nameFa}</Link>
                  <p className="mt-1 text-sm text-ink/70">
                    سایز {Number(l.size).toLocaleString("fa-IR")}
                    {l.lengthLabel ? ` · قد ${Number(l.lengthLabel).toLocaleString("fa-IR")}` : ""}
                    {l.colorFa ? ` · ${l.colorFa}` : ""}
                  </p>
                  <p className="mt-1 text-sm">{tomanLabel(l.unitPrice)}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <label className="text-sm">
                      تعداد
                      <input
                        type="number"
                        min={1}
                        max={4}
                        value={l.qty}
                        onChange={(e) => setQty(l.key, Math.min(4, Math.max(1, Number(e.target.value) || 1)))}
                        className="ms-2 w-16 border border-sand px-2 py-2"
                      />
                    </label>
                    <button type="button" className="text-sm underline" onClick={() => remove(l.key)}>
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between text-sm">
              <span>جمع کالا</span>
              <span>{pending ? "پس از تأیید فروشگاه" : tomanLabel(subtotal)}</span>
            </div>
            <p className="text-sm leading-7 text-ink/70">هزینه ارسال جداگانه و پس از هماهنگی اعلام می‌شود. پرداخت آنلاین فعال نیست.</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to="/shop" className="inline-flex min-h-12 items-center justify-center border border-ink px-5">ادامه خرید</Link>
              <Link to="/checkout" className="inline-flex min-h-12 items-center justify-center bg-ink px-5 text-paper">ثبت سفارش</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
