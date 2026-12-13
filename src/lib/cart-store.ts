import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine } from "@/lib/types";

type CartState = {
  lines: CartLine[];
  wished: string[];
  add: (line: CartLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toggleWish: (slug: string) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      wished: [],
      add: (line) =>
        set((s) => {
          const found = s.lines.find((l) => l.key === line.key);
          if (!found) return { lines: [...s.lines, line] };
          return {
            lines: s.lines.map((l) =>
              l.key === line.key ? { ...l, qty: Math.min(4, l.qty + line.qty), unitPrice: line.unitPrice } : l,
            ),
          };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.key === key ? { ...l, qty } : l)).filter((l) => l.qty > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      toggleWish: (slug) =>
        set((s) => ({
          wished: s.wished.includes(slug) ? s.wished.filter((x) => x !== slug) : [...s.wished, slug],
        })),
    }),
    { name: "laren-gallery-bag", version: 2 },
  ),
);
