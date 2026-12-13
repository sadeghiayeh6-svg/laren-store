import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { lineKey, tomanLabel } from "@/lib/format";
import { useCart } from "@/lib/cart-store";
import type { Product } from "@/lib/types";

export function BuyBox({ product }: { product: Product }) {
  const sizes = useMemo(
    () => [...new Set(product.variants.map((v) => v.size))],
    [product.variants],
  );
  const colors = useMemo(
    () => [...new Set(product.variants.map((v) => v.colorFa).filter(Boolean))],
    [product.variants],
  );
  const lengths = useMemo(
    () => [...new Set(product.variants.map((v) => v.lengthLabel).filter(Boolean))],
    [product.variants],
  );
  const [size, setSize] = useState(sizes[0] ?? "");
  const [color, setColor] = useState(colors[0] ?? "");
  const [length, setLength] = useState(lengths[0] ?? "");
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const add = useCart((s) => s.add);
  const navigate = useNavigate();

  const variant = product.variants.find(
    (v) => v.size === size && (colors.length === 0 || v.colorFa === color) && (lengths.length === 0 || v.lengthLabel === length),
  );
  const colorText = product.colorMode === "choice" ? color : note.trim();
  const blocked = !product.available || !variant || (variant.stock != null && variant.stock < 1);

  function push(go: boolean) {
    if (!variant || blocked) {
      setMsg("این ترکیب فعلاً قابل سفارش نیست.");
      return;
    }
    if (!colorText) {
      setMsg("رنگ را مشخص کنید.");
      return;
    }
    if (variant.stock != null && qty > variant.stock) {
      setMsg("تعداد از موجودی ثبت‌شده بیشتر است.");
      return;
    }
    add({
      key: lineKey(variant.id, colorText, variant.lengthLabel),
      variantId: variant.id,
      slug: product.slug,
      nameFa: product.nameFa,
      image: product.image,
      size: variant.size,
      colorFa: colorText,
      lengthLabel: variant.lengthLabel,
      unitPrice: product.priceToman,
      qty,
    });
    setMsg("به سبد اضافه شد.");
    if (go) void navigate({ to: "/checkout" });
  }

  return (
    <div className="space-y-5">
      <p className="text-lg">{tomanLabel(product.priceToman)}</p>
      {product.priceToman == null ? (
        <p className="text-sm leading-7 text-ink/70">
          قیمت این مدل روی سایت ثبت نشده است. سفارش با پرداخت در محل ثبت می‌شود و مبلغ را فروشگاه تأیید می‌کند.
        </p>
      ) : null}

      <fieldset>
        <legend className="text-sm">سایز</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={`min-w-12 border px-3 py-2 text-sm ${size === s ? "border-ink bg-ink text-paper" : "border-sand bg-foam"}`}
            >
              {Number(s).toLocaleString("fa-IR")}
            </button>
          ))}
        </div>
      </fieldset>

      {lengths.length > 0 ? (
        <fieldset>
          <legend className="text-sm">قد (سانتی‌متر)</legend>
          <div className="mt-2 flex gap-2">
            {lengths.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLength(l)}
                className={`border px-3 py-2 text-sm ${length === l ? "border-ink bg-ink text-paper" : "border-sand bg-foam"}`}
              >
                {Number(l).toLocaleString("fa-IR")}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {product.colorMode === "choice" ? (
        <fieldset>
          <legend className="text-sm">رنگ</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`border px-3 py-2 text-sm ${color === c ? "border-ink bg-ink text-paper" : "border-sand bg-foam"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <label className="block text-sm">
          رنگ مورد نظر
          {product.colorCount ? ` (${product.colorCount.toLocaleString("fa-IR")} رنگ)` : ""}
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-2 w-full border border-sand bg-foam px-3 py-3"
            placeholder="مثلاً آبی روشن"
          />
        </label>
      )}

      <label className="block text-sm">
        تعداد
        <input
          type="number"
          min={1}
          max={4}
          value={qty}
          onChange={(e) => setQty(Math.min(4, Math.max(1, Number(e.target.value) || 1)))}
          className="mt-2 w-24 border border-sand bg-foam px-3 py-3"
        />
      </label>

      {variant?.stock != null ? (
        <p className="text-sm text-ink/70">موجودی ثبت‌شده: {variant.stock.toLocaleString("fa-IR")}</p>
      ) : (
        <p className="text-sm text-ink/70">موجودی عددی این سایز در سایت ثبت نشده و هنگام تأیید سفارش هماهنگ می‌شود.</p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={blocked}
          onClick={() => push(false)}
          className="min-h-12 flex-1 bg-ink px-4 text-paper disabled:opacity-40"
        >
          افزودن به سبد
        </button>
        <button
          type="button"
          disabled={blocked}
          onClick={() => push(true)}
          className="min-h-12 flex-1 border border-ink px-4 disabled:opacity-40"
        >
          خرید
        </button>
      </div>
      {msg ? <p className="text-sm text-denim">{msg}</p> : null}
      {!product.available ? <p className="text-sm">این مدل فعلاً ناموجود است.</p> : null}
    </div>
  );
}
