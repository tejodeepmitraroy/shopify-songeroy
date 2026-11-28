import { formatMoney } from "@shopify/hydrogen";

export function formatPrice(
  money?: { amount: string; currencyCode: string } | null,
  locale = "en-US",
): string {
  if (!money?.amount) return "";
  try {
    const formatted = formatMoney(
      { amount: money.amount, currencyCode: money.currencyCode as any },
      { locale },
    );
    return String(formatted);
  } catch {
    const amountNum = parseFloat(money.amount);
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: money.currencyCode || "USD",
    }).format(isNaN(amountNum) ? 0 : amountNum);
  }
}
