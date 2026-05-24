import { Product, ProductColor } from '@core/models/product.model';
import { resolveImageList } from './image.util';

/** Normalize API product shape (variant images array, numeric fields). */
export function normalizeProduct(raw: Product): Product {
  const colors: ProductColor[] = (raw.colors ?? []).map((c) => {
    const images =
      c.images?.length ? c.images : resolveImageList((c as ProductColor & { image?: string }).image);
    return {
      id: c.id,
      name: c.name,
      code: c.code || '#888888',
      stock: Number(c.stock ?? 0),
      images,
      image: images[0],
    };
  });

  return {
    ...raw,
    price: Number(raw.price),
    stock: Number(raw.stock ?? 0),
    discount: raw.discount != null ? Number(raw.discount) : undefined,
    colors,
  };
}

export function normalizeProducts(list: Product[]): Product[] {
  return list.map(normalizeProduct);
}
