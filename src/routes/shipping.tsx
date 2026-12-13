import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { publicSettings } from "@/lib/catalog.functions";
import { business } from "@/lib/business";

export const Route = createFileRoute("/shipping")({
  loader: () => publicSettings(),
  head: () => ({ meta: [{ title: "ارسال | گالری لارن" }] }),
  component: ShippingPage,
});

function ShippingPage() {
  const settings = Route.useLoaderData();
  return (
    <div>
      <PageIntro title="ارسال" />
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-10 text-sm leading-8">
        <p>سفارش آنلاین و حضوری پذیرفته می‌شود.</p>
        <p>{settings.shippingNote}</p>
        <p>تحویل حضوری در شعبه اهواز: {business.ahvazAddress}</p>
        <p>مبلغ ارسال تا وقتی فروشگاه عددی برای آن ثبت نکرده، در جمع سفارش محاسبه نمی‌شود.</p>
      </div>
    </div>
  );
}
