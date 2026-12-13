import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { business } from "@/lib/business";

export const Route = createFileRoute("/returns")({
  head: () => ({ meta: [{ title: "تعویض و مرجوعی | گالری لارن" }] }),
  component: () => (
    <div>
      <PageIntro title="تعویض و مرجوعی" />
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-10 text-sm leading-8">
        <p>مهلت و شرایط دقیق تعویض هنوز توسط فروشگاه به‌صورت عمومی اعلام نشده است.</p>
        <p>
          برای تعویض سایز یا رنگ، پیش از ارسال یا مراجعه با شماره{" "}
          <a className="underline" href={`tel:${business.phone}`}><span dir="ltr">{business.phoneDisplay}</span></a>{" "}
          هماهنگ کنید.
        </p>
      </div>
    </div>
  ),
});
