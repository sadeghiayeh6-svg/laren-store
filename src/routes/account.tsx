import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { myOrders } from "@/lib/order.functions";
import { formatWhen, tomanLabel } from "@/lib/format";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "حساب من | گالری لارن" }] }),
  component: AccountPage,
});

function Orders() {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof myOrders>> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    myOrders()
      .then(setRows)
      .catch(() => setError("فهرست سفارش‌ها خوانده نشد."));
  }, []);
  if (error) return <p className="text-sm">{error}</p>;
  if (!rows) return <p className="text-sm">در حال خواندن…</p>;
  if (rows.length === 0) return <p className="text-sm">سفارشی با این حساب ثبت نشده. پیگیری با شماره سفارش همچنان ممکن است.</p>;
  return (
    <ul className="space-y-3 text-sm">
      {rows.map((r) => (
        <li key={r.code} className="border border-sand p-3">
          <p dir="ltr" className="text-end">{r.code}</p>
          <p>{formatWhen(r.createdAt)} · {r.pricePending ? "در انتظار قیمت" : tomanLabel(r.subtotal)}</p>
        </li>
      ))}
    </ul>
  );
}

function AccountPage() {
  return (
    <div>
      <PageIntro title="حساب من" lede="ورود برای دیدن سفارش‌هایی است که با همین حساب ثبت شده‌اند. ثبت سفارش بدون ورود هم ممکن است." />
      <div className="mx-auto max-w-xl px-4 py-8">
        <SignedOut>
          <Link to="/login" className="inline-flex min-h-12 items-center bg-ink px-5 text-paper">ورود</Link>
        </SignedOut>
        <SignedIn>
          <div className="mb-6"><UserButton /></div>
          <Orders />
        </SignedIn>
      </div>
    </div>
  );
}
