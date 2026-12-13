import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageIntro } from "@/components/shell";
import { trackOrder } from "@/lib/order.functions";
import { formatWhen, tomanLabel } from "@/lib/format";

export const Route = createFileRoute("/track")({
  head: () => ({ meta: [{ title: "پیگیری سفارش | گالری لارن" }] }),
  component: TrackPage,
});

const statusFa: Record<string, string> = {
  placed: "ثبت شده",
  confirmed: "تأیید فروشگاه",
  cancelled: "لغو شده",
};

function TrackPage() {
  const [error, setError] = useState("");
  const [result, setResult] = useState<Awaited<ReturnType<typeof trackOrder>> | "idle">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    try {
      const found = await trackOrder({
        data: { code: String(form.get("code") ?? ""), phone: String(form.get("phone") ?? "") },
      });
      setResult(found);
      if (!found) setError("سفارشی با این شماره و موبایل پیدا نشد.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "پیگیری انجام نشد.");
    }
  }

  return (
    <div>
      <PageIntro title="پیگیری سفارش" lede="شماره سفارش و همان موبایلی را که هنگام ثبت نوشته‌اید وارد کنید." />
      <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-3 px-4 py-8">
        <label className="block text-sm">شماره سفارش
          <input name="code" required dir="ltr" className="mt-1 w-full border border-sand px-3 py-3 text-end" />
        </label>
        <label className="block text-sm">موبایل
          <input name="phone" required dir="ltr" className="mt-1 w-full border border-sand px-3 py-3 text-end" />
        </label>
        <button className="min-h-12 w-full bg-ink text-paper" type="submit">پیگیری</button>
        {error ? <p className="text-sm">{error}</p> : null}
      </form>
      {result && result !== "idle" ? (
        <div className="mx-auto max-w-md px-4 pb-10 text-sm leading-7">
          <p>وضعیت: {statusFa[result.status] ?? result.status}</p>
          <p>تاریخ: {formatWhen(result.createdAt)}</p>
          <p>{result.fulfillment === "pickup" ? "تحویل حضوری اهواز" : "ارسال به نشانی"}</p>
          <p>{result.pricePending ? "مبلغ هنوز تأیید نشده است." : `مبلغ کالا: ${tomanLabel(result.subtotal)}`}</p>
          <ul className="mt-3 space-y-1">
            {result.items.map((i, n) => (
              <li key={n}>{i.nameFa} — سایز {Number(i.size).toLocaleString("fa-IR")} — {i.colorFa} — {i.qty.toLocaleString("fa-IR")} عدد</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
