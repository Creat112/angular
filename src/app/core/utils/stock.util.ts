export function isInStock(stock: number | undefined | null): boolean {
  return (stock ?? 0) > 0;
}

export function isLowStock(stock: number | undefined | null): boolean {
  const s = stock ?? 0;
  return s > 0 && s <= 5;
}

export function stockLabel(stock: number | undefined | null): string {
  const s = stock ?? 0;
  if (s <= 0) return 'Out of stock';
  if (s <= 5) return `Only ${s} left`;
  return `${s} in stock`;
}

export function stockStatusClass(stock: number | undefined | null): string {
  const s = stock ?? 0;
  if (s <= 0) return 'out-of-stock';
  if (s <= 5) return 'low-stock';
  return 'in-stock';
}
