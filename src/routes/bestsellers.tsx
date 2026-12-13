import { createFileRoute, Link } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";

export const Route = createFileRoute("/bestsellers")({
  component: () => (
    <div>
      <PageIntro title="پرفروش‌ها" lede="تا وقتی فروشگاه مدلی را پرفروش اعلام نکرده، این صفحه خالی می‌ماند." />
      <p className="mx-auto max-w-6xl px-4 py-10 text-sm">
        <Link to="/shop" className="underline">رفتن به فروشگاه</Link>
      </p>
    </div>
  ),
});
