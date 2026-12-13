import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { PageIntro } from "@/components/shell";
import { adminHome, claimStore, createProduct, saveProduct, saveSetting, setOrderStatus } from "@/lib/admin.functions";
import { tomanLabel } from "@/lib/format";

export const Route = createFileRoute("/admin")({
  loader: () => adminHome(),
  head: () => ({ meta: [{ title: "مدیریت | گالری لارن" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function AdminPage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const [error, setError] = useState("");

  async function run(task: () => Promise<unknown>) {
    setError("");
    try {
      await task();
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "انجام نشد.");
    }
  }

  if (data.state === "signed_out") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-sm">
        <h1 className="text-2xl font-semibold">مدیریت فروشگاه</h1>
        <p className="mt-3">برای ویرایش قیمت و دیدن سفارش‌ها وارد شوید.</p>
        <Link to="/login" className="mt-6 inline-flex min-h-12 items-center bg-ink px-5 text-paper">ورود</Link>
      </div>
    );
  }

  if (data.state === "no_role") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-sm leading-7">
        <h1 className="text-2xl font-semibold">مدیریت فروشگاه</h1>
        <p className="mt-3">این حساب دسترسی مدیریت ندارد.</p>
        {data.canClaim ? (
          <button type="button" className="mt-4 min-h-12 bg-ink px-5 text-paper" onClick={() => run(() => claimStore())}>
            فعال‌سازی مدیریت فروشگاه
          </button>
        ) : (
          <p>مدیر فروشگاه قبلاً ثبت شده است.</p>
        )}
        {error ? <p className="mt-3">{error}</p> : null}
      </div>
    );
  }

  function download() {
    const header = "code,name,phone,city,status,subtotal,pending\n";
    const body = data.state === "ok"
      ? data.orders.map((o) => [o.code, o.name, o.phone, o.city, o.status, o.subtotal ?? "", o.pricePending].join(",")).join("\n")
      : "";
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laren-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageIntro title="مدیریت" lede="قیمت خالی یعنی استعلام. موجودی خالی یعنی تعداد در سایت کنترل نمی‌شود." />
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
        {error ? <p className="text-sm text-denim">{error}</p> : null}
        <section className="grid gap-3 sm:grid-cols-4">
          {[
            ["سفارش‌ها", data.stats.orders.toLocaleString("fa-IR")],
            ["در انتظار قیمت", data.stats.pendingPrice.toLocaleString("fa-IR")],
            ["فروش قیمت‌دار", tomanLabel(data.stats.revenue)],
            ["میانگین سفارش قیمت‌دار", tomanLabel(data.stats.average || null)],
          ].map(([k, v]) => (
            <div key={k} className="border border-sand p-4">
              <p className="text-xs text-ink/60">{k}</p>
              <p className="mt-2 text-lg">{v}</p>
            </div>
          ))}
        </section>
        <p className="text-sm text-ink/60">بازدید سایت ثبت نمی‌شود؛ نرخ تبدیل ساخته نشده است.</p>
        {data.byDay.length > 0 ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byDay}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Bar dataKey="orders" fill="#2f3d52" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm">هنوز سفارشی برای نمودار نیست.</p>
        )}
        {data.lowStock.length > 0 ? (
          <ul className="text-sm">
            {data.lowStock.map((r) => (
              <li key={`${r.nameFa}-${r.size}`}>{r.nameFa} سایز {r.size}: {r.stock.toLocaleString("fa-IR")}</li>
            ))}
          </ul>
        ) : null}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold">مدل‌ها</h2>
          {data.products.map((p) => (
            <form
              key={p.id}
              className="grid gap-3 border border-sand p-4 text-sm md:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const priceRaw = String(form.get("price") ?? "").trim();
                const stockRaw = String(form.get("stock") ?? "").trim();
                const file = form.get("image");
                const send = async () => {
                  let image = "";
                  if (file instanceof File && file.size > 0) {
                    if (file.size > 1_200_000) throw new Error("حجم تصویر بیشتر از حد مجاز است.");
                    image = await new Promise<string>((resolve, reject) => {
                      const reader = new FileReader();
                      reader.onload = () => resolve(String(reader.result ?? ""));
                      reader.onerror = () => reject(new Error("خواندن تصویر نشد."));
                      reader.readAsDataURL(file);
                    });
                  }
                  await saveProduct({
                    data: {
                      id: p.id,
                      nameFa: String(form.get("name") ?? ""),
                      descriptionFa: String(form.get("description") ?? ""),
                      fabricFa: String(form.get("fabric") ?? ""),
                      fitFa: String(form.get("fit") ?? ""),
                      lengthNoteFa: String(form.get("length") ?? ""),
                      priceToman: priceRaw === "" ? null : Number(priceRaw),
                      stock: stockRaw === "" ? null : Number(stockRaw),
                      available: form.get("available") === "on",
                      isNew: form.get("isNew") === "on",
                      image,
                    },
                  });
                };
                void run(send);
              }}
            >
              <p className="md:col-span-2 text-ink/50" dir="ltr">{p.slug}</p>
              <input name="name" defaultValue={p.nameFa} className="border border-sand px-3 py-2" />
              <input name="price" defaultValue={p.priceToman ?? ""} inputMode="numeric" placeholder="قیمت تومان، خالی = استعلام" className="border border-sand px-3 py-2" />
              <textarea name="description" defaultValue={p.descriptionFa} rows={3} className="border border-sand px-3 py-2 md:col-span-2" />
              <input name="fabric" defaultValue={p.fabricFa} placeholder="پارچه" className="border border-sand px-3 py-2" />
              <input name="fit" defaultValue={p.fitFa} placeholder="مدل" className="border border-sand px-3 py-2" />
              <input name="length" defaultValue={p.lengthNoteFa} placeholder="قد" className="border border-sand px-3 py-2" />
              <input name="stock" defaultValue={p.stock ?? ""} inputMode="numeric" placeholder="موجودی همه سایزها، خالی = بدون شمارش" className="border border-sand px-3 py-2" />
              <label className="flex items-center gap-2"><input type="checkbox" name="available" defaultChecked={p.available} /> قابل سفارش</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="isNew" defaultChecked={p.isNew} /> تازه</label>
              <input name="image" type="file" accept="image/*" className="text-xs md:col-span-2" />
              {p.hasUpload ? <p className="text-xs text-ink/60">یک تصویر بارگذاری‌شده ذخیره شده است.</p> : null}
              <button className="min-h-11 bg-ink text-paper md:col-span-2" type="submit">ذخیره</button>
            </form>
          ))}
        </section>
        <form
          className="grid gap-3 border border-sand p-4 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const priceRaw = String(form.get("price") ?? "").trim();
            void run(() =>
              createProduct({
                data: {
                  slug: String(form.get("slug") ?? ""),
                  nameFa: String(form.get("nameFa") ?? ""),
                  nameEn: String(form.get("nameEn") ?? ""),
                  descriptionFa: String(form.get("description") ?? ""),
                  categorySlug: String(form.get("category") ?? "jeans"),
                  sizes: String(form.get("sizes") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
                  priceToman: priceRaw === "" ? null : Number(priceRaw),
                },
              }),
            );
          }}
        >
          <h2 className="text-xl font-semibold">مدل تازه</h2>
          <input name="slug" placeholder="slug-english" dir="ltr" required className="border border-sand px-3 py-2" />
          <input name="nameFa" placeholder="نام فارسی" required className="border border-sand px-3 py-2" />
          <input name="nameEn" placeholder="English name" required className="border border-sand px-3 py-2" />
          <textarea name="description" required placeholder="توضیح" className="border border-sand px-3 py-2" />
          <select name="category" className="border border-sand px-3 py-2">
            <option value="jeans">شلوار جین</option>
            <option value="fabric">شلوار پارچه‌ای</option>
          </select>
          <input name="sizes" placeholder="38,40,42" dir="ltr" required className="border border-sand px-3 py-2" />
          <input name="price" placeholder="قیمت یا خالی" className="border border-sand px-3 py-2" />
          <button className="min-h-11 border border-ink" type="submit">افزودن</button>
        </form>
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">سفارش‌ها</h2>
            <button type="button" className="text-sm underline" onClick={download}>دانلود گزارش</button>
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {data.orders.length === 0 ? <li>سفارشی نیست.</li> : null}
            {data.orders.map((o) => (
              <li key={o.code} className="border border-sand p-3">
                <p dir="ltr">{o.code}</p>
                <p>{o.name} · {o.phone} · {o.city} · {o.fulfillment === "pickup" ? "حضوری" : "ارسال"}</p>
                <p>{o.pricePending ? "در انتظار قیمت" : tomanLabel(o.subtotal)} · {o.status}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" className="underline" onClick={() => run(() => setOrderStatus({ data: { code: o.code, status: "confirmed" } }))}>تأیید</button>
                  <button type="button" className="underline" onClick={() => run(() => setOrderStatus({ data: { code: o.code, status: "cancelled" } }))}>لغو</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <form
          className="space-y-3 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            void run(() =>
              saveSetting({
                data: {
                  gaMeasurementId: String(form.get("ga") ?? ""),
                  shippingNote: String(form.get("ship") ?? ""),
                },
              }),
            );
          }}
        >
          <h2 className="text-xl font-semibold">تنظیمات</h2>
          <input name="ga" dir="ltr" placeholder="G-XXXXXXXX" className="w-full border border-sand px-3 py-2" />
          <textarea name="ship" defaultValue="هزینه ارسال در سایت اعلام نشده است و هنگام هماهنگی سفارش مشخص می‌شود." rows={3} className="w-full border border-sand px-3 py-2" />
          <button className="min-h-11 border border-ink px-4" type="submit">ذخیره تنظیمات</button>
        </form>
      </div>
    </div>
  );
}
