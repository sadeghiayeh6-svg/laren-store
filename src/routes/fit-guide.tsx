import { createFileRoute } from "@tanstack/react-router";
import { PageIntro } from "@/components/shell";

const models = [
  ["بالنی", "برای اندام‌های باریک و متوسط که می‌خواهند به پایین‌تنه حجم بدهند.", "با تاپ کوتاه یا پیراهن داخل شلوار تا فرم کمر دیده شود."],
  ["واید لگ", "تقریباً برای همه؛ به‌خصوص اندام‌های گلابی و قدهای بلند. قد ۱۱۵ سانتی پا را کشیده‌تر نشان می‌دهد.", "با کفش پاشنه‌دار یا کتانی، دمپا روی زمین نمی‌کشد."],
  ["فول بگ", "برای استایل راحت و کسانی که فرم آزاد را دوست دارند.", "بالاتنه را جذب‌تر انتخاب کنید."],
  ["کراپ بگ", "برای قدهای کوتاه و متوسط؛ دمپای بالای مچ قد را کوتاه نشان نمی‌دهد.", "با کتانی یا لوفر، مچ پا دیده می‌شود."],
  ["بگ پارچه‌ای", "برای محیط کار و مهمانی؛ مناسب کسانی که جین سفت را دوست ندارند.", "مدل دو کمر، کمر را مرتب‌تر نشان می‌دهد."],
];

const sizes = [
  ["۳۶", "۶۴–۶۸", "۹۰–۹۴"],
  ["۳۸", "۶۸–۷۲", "۹۴–۹۸"],
  ["۴۰", "۷۲–۷۶", "۹۸–۱۰۲"],
  ["۴۲", "۷۶–۸۲", "۱۰۲–۱۰۶"],
  ["۴۴", "۸۲–۸۸", "۱۰۶–۱۱۰"],
  ["۴۶", "۸۸–۹۴", "۱۱۰–۱۱۶"],
];

export const Route = createFileRoute("/fit-guide")({
  head: () => ({
    meta: [
      { title: "راهنمای مدل و سایز | گالری لارن" },
      { name: "description", content: "راهنمای انتخاب بالنی، واید لگ، فول بگ، کراپ بگ و بگ پارچه‌ای به همراه جدول سایز زنانه." },
    ],
  }),
  component: () => (
    <div>
      <PageIntro title="راهنمای انتخاب مدل" lede="جدول سایز عمومی و تقریبی است. اندازه دقیق هر مدل را از فروشگاه بپرسید." />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        {models.map(([name, who, tip]) => (
          <article key={name} className="border border-sand p-4">
            <h2 className="text-lg font-semibold">{name}</h2>
            <p className="mt-2 text-sm leading-7">{who}</p>
            <p className="mt-1 text-sm leading-7 text-denim">{tip}</p>
          </article>
        ))}
        <h2 className="pt-4 text-xl font-semibold">جدول سایز زنانه (اروپایی)</h2>
        <p className="text-sm text-ink/70">اندازه‌های بدن به سانتی‌متر.</p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-sand text-start">
              <th className="py-2 font-medium">سایز</th>
              <th className="py-2 font-medium">دور کمر</th>
              <th className="py-2 font-medium">دور باسن</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map((row) => (
              <tr key={row[0]} className="border-b border-sand">
                {row.map((cell) => <td key={cell} className="py-2">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ),
});
