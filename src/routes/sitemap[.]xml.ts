import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const sql = await getSql();
        const products = await sql<{ slug: string }>`select slug from products order by sort`;
        const paths = [
          "/",
          "/shop",
          "/new",
          "/fit-guide",
          "/branches",
          "/about",
          "/contact",
          "/faq",
          "/shipping",
          "/returns",
          "/privacy",
          "/cart",
          "/checkout",
          "/track",
          ...products.map((p) => `/products/${p.slug}`),
          "/shop/jeans",
          "/shop/fabric",
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `<url><loc>${origin}${p}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
