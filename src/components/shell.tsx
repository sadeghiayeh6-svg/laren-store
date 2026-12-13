import { Link } from "@tanstack/react-router";
import { Menu, X, ShoppingBag } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { business } from "@/lib/business";
import { useCart } from "@/lib/cart-store";

const links = [
  { to: "/shop", label: "فروشگاه" },
  { to: "/new", label: "تازه‌ها" },
  { to: "/fit-guide", label: "راهنمای مدل" },
  { to: "/branches", label: "شعبه‌ها" },
  { to: "/about", label: "درباره" },
  { to: "/contact", label: "تماس" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  useEffect(() => setReady(true), []);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="bg-ink text-paper">
        <p className="mx-auto max-w-6xl px-4 py-2 text-center text-xs sm:text-sm">
          <span className="font-display tracking-widest">Turkish Denim Collection</span>
          <span className="mx-2 text-gold">·</span>
          سفارش آنلاین و حضوری
          <span className="mx-2 text-gold">·</span>
          خرید اقساطی با اسنپ‌پی
        </p>
      </div>
      <header className="sticky top-0 z-40 border-b border-sand bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <button
            type="button"
            className="grid size-11 place-items-center lg:hidden"
            aria-label={open ? "بستن منو" : "منو"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <Link to="/" className="flex items-center gap-3" aria-label="گالری لارن، صفحه اصلی">
            <img src="/media/catalog/logo.png" alt="" width={40} height={40} className="size-10 rounded-full" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-sm tracking-widest sm:text-base">GALLERY LAREN</span>
              <span className="mt-1 text-xs text-denim">گالری لارن</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm lg:flex">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="py-2 hover:text-denim">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <a href={`tel:${business.phone}`} className="hidden px-2 text-sm hover:text-denim xl:inline">
              <span dir="ltr">{business.phoneDisplay}</span>
            </a>
            <Link to="/cart" aria-label="سبد خرید" className="relative grid size-11 place-items-center">
              <ShoppingBag className="size-5" />
              {ready && count > 0 ? (
                <span className="absolute top-1 end-1 grid min-w-5 place-items-center rounded-full bg-denim px-1 text-xs text-paper">
                  {count.toLocaleString("fa-IR")}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
        {open ? (
          <nav className="border-t border-sand px-4 py-3 lg:hidden">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="block py-3 text-base"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <a href={`tel:${business.phone}`} className="block py-3">
              تماس: <span dir="ltr">{business.phoneDisplay}</span>
            </a>
          </nav>
        ) : null}
      </header>
      <main>{children}</main>
      <footer className="mt-20 bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-3">
          <div>
            <p className="font-display tracking-widest">GALLERY LAREN</p>
            <p className="mt-3 text-sm leading-7 text-paper/80">
              شلوار جین و پارچه‌ای زنانه. سفارش آنلاین و حضوری در شعبه اهواز.
            </p>
          </div>
          <div className="text-sm leading-8">
            <p className="text-gold">شعبه اهواز</p>
            <p className="text-paper/80">{business.ahvazAddress}</p>
            <p className="text-paper/80">{business.ahvazHours}</p>
            <a className="mt-2 inline-block underline" href={`tel:${business.phone}`}>
              <span dir="ltr">{business.phoneDisplay}</span>
            </a>
          </div>
          <div className="text-sm leading-8">
            <a className="block hover:text-gold" href={business.instagram} target="_blank" rel="noreferrer">
              اینستاگرام {business.instagramHandle}
            </a>
            <Link to="/shipping" className="block hover:text-gold">ارسال</Link>
            <Link to="/returns" className="block hover:text-gold">تعویض و مرجوعی</Link>
            <Link to="/faq" className="block hover:text-gold">سوالات</Link>
            <Link to="/privacy" className="block hover:text-gold">حریم خصوصی</Link>
            <Link to="/track" className="block hover:text-gold">پیگیری سفارش</Link>
            <Link to="/account" className="block hover:text-gold">حساب من</Link>
            <Link to="/wishlist" className="block hover:text-gold">علاقه‌مندی‌ها</Link>
            <Link to="/admin" className="block hover:text-gold">مدیریت فروشگاه</Link>
          </div>
        </div>
        <div className="border-t border-paper/15">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-xs text-paper/70 sm:flex-row sm:items-center sm:justify-between">
            <p>© ۱۴۰۵ گالری لارن</p>
            <p className="border border-gold/50 px-3 py-2 text-gold">خرید اقساطی با اسنپ‌پی · پرداخت آنلاین هنوز فعال نیست</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker?: string; title: string; lede?: string }) {
  return (
    <header className="border-b border-sand bg-foam">
      <div className="mx-auto max-w-6xl px-4 py-10">
        {kicker ? <p className="font-display text-sm tracking-widest text-gold">{kicker}</p> : null}
        <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
        {lede ? <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/75">{lede}</p> : null}
      </div>
    </header>
  );
}
