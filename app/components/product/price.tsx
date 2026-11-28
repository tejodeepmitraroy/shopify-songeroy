import { formatPrice } from "~/lib/format";

export interface PriceProps {
  price?: {
    amount: string;
    currencyCode: string;
  } | null;
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  } | null;
  className?: string;
}

export function Price({ price, compareAtPrice, className = "" }: PriceProps) {
  if (!price?.amount) return null;

  const isOnSale =
    compareAtPrice?.amount &&
    parseFloat(compareAtPrice.amount) > parseFloat(price.amount);

  return (
    <div className={`flex items-baseline space-x-2 ${className}`}>
      <span className="font-medium text-neutral-900 dark:text-neutral-100">
        {formatPrice(price)}
      </span>
      {isOnSale && (
        <span className="text-xs sm:text-sm line-through text-neutral-400 dark:text-neutral-500">
          {formatPrice(compareAtPrice)}
        </span>
      )}
    </div>
  );
}
