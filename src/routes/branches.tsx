import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { business } from "@/lib/business";

export const Route = createFileRoute("/branches")({
  head: () => ({ meta: [{ title: "شعبه‌ها | گالری لارن" }] }),
  component: () => (
    <div>
      <PageIntro title="شعبه‌ها" />
      <div className="mx-auto grid max-w-4xl gap-4 px-4 py-10 md:grid-cols-2">
        <article className="border border-sand bg-foam p-6 text-sm leading-8">
          <h2 className="text-xl font-semibold">شعبه اهواز</h2>
          <p className="mt-3">{business.ahvazAddress}</p>
          <p>{business.ahvazHours}</p>
          <a className="underline" href={`tel:${business.phone}`}><span dir="ltr">{business.phoneDisplay}</span></a>
        </article>
        <article className="border border-dashed border-sand p-6 text-sm leading-8">
          <h2 className="text-xl font-semibold">{business.tehranStatus}</h2>
          <p className="mt-3 text-ink/70">نشانی، تلفن و ساعت کاری شعبه تهران هنوز اعلام نشده و اینجا خالی می‌ماند تا بعداً اضافه شود.</p>
        </article>
      </div>
    </div>
  ),
});
