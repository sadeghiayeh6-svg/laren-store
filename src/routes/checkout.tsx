import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageIntro } from "@/components/shell";
import { useCart } from "@/lib/cart-store";
import { placeOrder } from "@/lib/order.functions";
import { business, provinces } from "@/lib/business";
import { tomanLabel } from "@/lib/format";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "ثبت سفارش | گالری لارن" },
      { name: "description", content: "ثبت سفارش گالری لارن با پرداخت در محل. پرداخت آنلاین هنوز فعال نیست." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const [fulfillment, setFulfillment] = useState<"delivery" | "pickup">("delivery");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ code: string; pricePending: boolean; subtotal: number | null } | null>(null);
  const pricePending = lines.some((l) => l.unitPrice == null);
  const subtotal = pricePending ? null : lines.reduce((s, l) => s + (l.unitPrice ?? 0) * l.qty, 0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    setPending(true);
    try {
      const result = await placeOrder({
        data: {
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty, colorFa: l.colorFa })),
          name: String(form.get("name") ?? ""),
          phone: String(form.get("phone") ?? ""),
          province: String(form.get("province") ?? ""),
          city: String(form.get("city") ?? ""),
          address: fulfillment === "pickup" ? business.ahvazAddress : String(form.get("address") ?? ""),
          postalCode: String(form.get("postal") ?? ""),
          fulfillment,
          note: String(form.get("note") ?? ""),
          hp: String(form.get("hp") ?? ""),
        },
      });
      clear();
      setDone(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت سفارش انجام نشد.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <p className="font-display tracking-widest text-gold">Order</p>
        <h1 className="mt-2 text-3xl font-semibold">سفارش ثبت شد</h1>
        <p className="mt-4 text-sm leading-7">
          شماره سفارش <strong dir="ltr">{done.code}</strong> است. پرداخت این سفارش هنگام تحویل است و پرداخت آنلاین انجام نشده.
        </p>
        <p className="mt-3 text-sm leading-7">
          {done.pricePending ? "مبلغ نهایی پس از تأیید فروشگاه اعلام می‌شود." : `مبلغ کالا: ${tomanLabel(done.subtotal)}`}
        </p>
        <p className="mt-3 text-sm">برای هماهنگی: <a className="underline" href={`tel:${business.phone}`}><span dir="ltr">{business.phoneDisplay}</span></a></p>
        <Link to="/track" className="mt-6 inline-block underline">پیگیری سفارش</Link>
      </div>
    );
  }

  return (
    <div>
      <PageIntro
        title="ثبت سفارش"
        lede="پرداخت آنلاین فعال نیست. سفارش با پرداخت در محل ثبت می‌شود و یک شماره سفارش می‌گیرید."
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 lg:grid-cols-[1.2fr_0.8fr]">
        {lines.length === 0 ? (
          <p className="text-sm">سبد خالی است. <Link to="/shop" className="underline">فروشگاه</Link></p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block text-sm">نام و نام خانوادگی
              <input name="name" required minLength={3} className="mt-1 w-full border border-sand bg-foam px-3 py-3" />
            </label>
            <label className="block text-sm">موبایل
              <input name="phone" required inputMode="tel" dir="ltr" className="mt-1 w-full border border-sand bg-foam px-3 py-3 text-end" placeholder="0912..." />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">استان
                <select name="province" defaultValue="خوزستان" className="mt-1 w-full border border-sand bg-foam px-3 py-3">
                  {provinces.map((p) => <option key={p}>{p}</option>)}
                </select>
              </label>
              <label className="text-sm">شهر
                <input name="city" required defaultValue="اهواز" className="mt-1 w-full border border-sand bg-foam px-3 py-3" />
              </label>
            </div>
            <fieldset className="space-y-2 text-sm">
              <legend>نحوه تحویل</legend>
              <label className="flex items-center gap-2">
                <input type="radio" name="fulfillment" checked={fulfillment === "delivery"} onChange={() => setFulfillment("delivery")} />
                ارسال به نشانی
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="fulfillment" checked={fulfillment === "pickup"} onChange={() => setFulfillment("pickup")} />
                تحویل حضوری در شعبه اهواز
              </label>
            </fieldset>
            {fulfillment === "delivery" ? (
              <>
                <label className="block text-sm">نشانی
                  <textarea name="address" required minLength={8} rows={3} className="mt-1 w-full border border-sand bg-foam px-3 py-3" />
                </label>
                <label className="block text-sm">کد پستی
                  <input name="postal" required inputMode="numeric" dir="ltr" className="mt-1 w-full border border-sand bg-foam px-3 py-3 text-end" />
                </label>
              </>
            ) : (
              <p className="text-sm leading-7 text-ink/70">{business.ahvazAddress}</p>
            )}
            <label className="block text-sm">یادداشت
              <textarea name="note" rows={2} className="mt-1 w-full border border-sand bg-foam px-3 py-3" />
            </label>
            <input name="hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <fieldset className="border border-sand p-4 text-sm leading-7">
              <legend className="px-1">پرداخت</legend>
              <label className="flex items-start gap-2">
                <input type="radio" checked readOnly name="pay" />
                <span>پرداخت در محل / پرداخت هنگام تحویل</span>
              </label>
              <p className="mt-2 text-ink/70">درگاه پرداخت آنلاین وصل نیست و مبلغی از شما به‌صورت آنلاین گرفته نمی‌شود.</p>
              <p className="mt-2 text-ink/70">خرید اقساطی اسنپ‌پی از طریق فروشگاه هماهنگ می‌شود، نه با دکمه پرداخت در این صفحه.</p>
            </fieldset>
            {error ? <p className="text-sm text-denim">{error}</p> : null}
            <button type="submit" disabled={pending} className="min-h-12 w-full bg-ink text-paper disabled:opacity-50">
              {pending ? "در حال ثبت…" : "تأیید سفارش"}
            </button>
          </form>
        )}
        <aside className="h-fit border border-sand bg-foam p-4 text-sm">
          <h2 className="font-medium">خلاصه</h2>
          <ul className="mt-3 space-y-2">
            {lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3">
                <span>{l.nameFa} · {Number(l.size).toLocaleString("fa-IR")} · {l.qty.toLocaleString("fa-IR")}</span>
                <span>{tomanLabel(l.unitPrice)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-sand pt-3">جمع کالا: {pricePending ? "پس از تأیید فروشگاه" : tomanLabel(subtotal)}</p>
        </aside>
      </div>
    </div>
  );
}
