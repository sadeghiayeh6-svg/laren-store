import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "حریم خصوصی | گالری لارن" }] }),
  component: () => (
    <div>
      <PageIntro title="حریم خصوصی" />
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-10 text-sm leading-8">
        <p>برای ثبت سفارش، نام، موبایل، شهر و نشانی را می‌گیریم تا سفارش را هماهنگ کنیم.</p>
        <p>پیگیری سفارش فقط با شماره سفارش و همان موبایل ممکن است.</p>
        <p>این اطلاعات برای فروش کالا استفاده می‌شود و در صفحه عمومی منتشر نمی‌شود.</p>
      </div>
    </div>
  ),
});
