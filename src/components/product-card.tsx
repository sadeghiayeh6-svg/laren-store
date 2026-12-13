import { Link } from "@tanstack/react-router";
import { tomanLabel } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link to="/products/$slug" params={{ slug: product.slug }} className="group block">
      <div className="aspect-[3/4] overflow-hidden bg-sand">
        {product.image ? (
          <img
            src={product.image}
            alt={product.nameFa}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="grid h-full place-items-center px-4 text-center text-sm text-ink/60">
            عکس این مدل به‌زودی
          </div>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-medium">{product.nameFa}</h2>
          <p className="mt-1 text-xs text-denim">{product.categoryFa}</p>
        </div>
        {product.isNew ? <span className="text-xs text-gold">جدید</span> : null}
      </div>
      <p className="mt-2 text-sm">{tomanLabel(product.priceToman)}</p>
    </Link>
  );
}
