export type Variant = {
  id: number;
  size: string;
  colorFa: string;
  lengthLabel: string;
  sku: string;
  stock: number | null;
};

export type Product = {
  id: number;
  slug: string;
  sku: string;
  nameFa: string;
  nameEn: string;
  descriptionFa: string;
  categorySlug: string;
  categoryFa: string;
  fabricFa: string;
  fitFa: string;
  lengthNoteFa: string;
  colorMode: "choice" | "note";
  colorCount: number | null;
  priceToman: number | null;
  isNew: boolean;
  available: boolean;
  image: string;
  variants: Variant[];
};

export type Category = {
  slug: string;
  nameFa: string;
  nameEn: string;
  blurbFa: string;
  comingSoon: boolean;
};

export type CartLine = {
  key: string;
  variantId: number;
  slug: string;
  nameFa: string;
  image: string;
  size: string;
  colorFa: string;
  lengthLabel: string;
  unitPrice: number | null;
  qty: number;
};
