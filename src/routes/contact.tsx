import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";
import { business } from "@/lib/business";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "تماس | گالری لارن" },
      { name: "description", content: "تماس با گالری لارن برای سفارش، استعلام قیمت، رنگ و سایز." },
    ],
  }),
  component: () => (
    <div>
      <PageIntro title="تماس با ما" lede="برای سفارش، استعلام قیمت، رنگ و سایز تماس بگیرید یا در اینستاگرام پیام بدهید." />
      <div className="mx-auto grid max-w-3xl gap-4 px-4 py-10 text-sm leading-8">
        <a className="border border-sand p-4" href={`tel:${business.phone}`}>تلفن: <span dir="ltr">{business.phoneDisplay}</span></a>
        <a className="border border-sand p-4" href={business.instagram} target="_blank" rel="noreferrer">
          اینستاگرام {business.instagramHandle}
        </a>
        <div className="border border-sand p-4">
          <p>شعبه اهواز</p>
          <p>{business.ahvazAddress}</p>
          <p>{business.ahvazHours}</p>
        </div>
        <div className="border border-sand p-4">
          <p>{business.tehranStatus}</p>
          <p className="text-ink/70">نشانی و تلفن این شعبه هنوز اعلام نشده است.</p>
        </div>
      </div>
    </div>
  ),
});
