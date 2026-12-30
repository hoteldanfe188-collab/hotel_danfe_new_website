export function money(amount: string | number | null, currency: string): string | null {
  if (amount === null || !currency) return null;
  const n = Number(amount);
  return new Intl.NumberFormat("en", {
    style: "currency", currency, currencyDisplay: "code",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
  }).format(n);
}
