import { Link } from "react-router";
import { Price } from "./price";

export interface ProductCardData {
  id: string;
  title: string;
  handle: string;
  featuredImage?: {
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  priceRange?: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  } | null;
  compareAtPriceRange?: {
    minVariantPrice?: {
      amount: string;
      currencyCode: string;
    } | null;
  } | null;
  availableForSale?: boolean;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const price = product.priceRange?.minVariantPrice;
  const compareAtPrice = product.compareAtPriceRange?.minVariantPrice;
  const isAvailable = product.availableForSale ?? true;

  return (
    <article className="group relative flex flex-col">
      <Link
        to={`/products/${product.handle}`}
        className="block relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
      >
        {product.featuredImage?.url ? (
          <img
            src={product.featuredImage.url}
            alt={product.featuredImage.altText || product.title}
            loading="lazy"
            className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
            No image available
          </div>
        )}
        {!isAvailable && (
          <span className="absolute top-2 left-2 bg-neutral-900/80 text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded">
            Sold Out
          </span>
        )}
      </Link>

      <div className="mt-3 flex flex-col">
        <h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
          <Link to={`/products/${product.handle}`}>
            {product.title}
          </Link>
        </h3>
        <Price price={price} compareAtPrice={compareAtPrice} className="mt-1" />
      </div>
    </article>
  );
}
