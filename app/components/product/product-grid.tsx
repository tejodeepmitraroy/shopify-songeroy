import { ProductCard, type ProductCardData } from "./product-card";

export interface ProductGridProps {
  products: ProductCardData[];
  emptyMessage?: string;
}

export function ProductGrid({
  products,
  emptyMessage = "No products found in this category.",
}: ProductGridProps) {
  if (!products || products.length === 0) {
    return (
      <div className="text-center py-16 px-4 border border-dashed border-neutral-300 dark:border-neutral-800 rounded-lg">
        <p className="text-neutral-500 dark:text-neutral-400 text-sm">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
