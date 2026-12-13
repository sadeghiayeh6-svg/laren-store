import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { Shell } from "@/components/shell";
import { publicSettings } from "@/lib/catalog.functions";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  beforeLoad: async () => ({ settings: await publicSettings() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "گالری لارن | Gallery Laren" },
      {
        name: "description",
        content:
          "گالری لارن، شلوار جین ترک زنانه و شلوار پارچه‌ای؛ بالنی، واید لگ، فول بگ و کراپ بگ. سفارش آنلاین و حضوری در اهواز، سیتی سنتر خلیج فارس.",
      },
      { name: "theme-color", content: "#1A1A1A" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Vazirmatn:wght@300;400;500;600&display=swap",
      },
      { rel: "apple-touch-icon", href: "/icon-180.png" },
    ],
  }),
  component: Root,
});

function Root() {
  const { settings } = Route.useRouteContext();
  return (
    <html lang="fa" dir="rtl">
      <head>
        <HeadContent />
        {settings.gaMeasurementId ? (
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${settings.gaMeasurementId}`} />
        ) : null}
      </head>
      <body>
        <AuthProvider>
          <Shell>
            <Outlet />
          </Shell>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
