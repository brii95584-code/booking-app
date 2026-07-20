export const BOOKING_FEE_GBP = 2.99;

export const CURRENCIES = {
  GBP: { symbol: "£", rate: 1, label: "GBP (£)" },
  NGN: { symbol: "₦", rate: 1950, label: "NGN (₦)" },
};

export function formatPrice(amountGBP, currency = "GBP") {
  const c = CURRENCIES[currency] || CURRENCIES.GBP;
  const value = amountGBP * c.rate;
  return `${c.symbol}${value.toLocaleString(undefined, {
    minimumFractionDigits: currency === "NGN" ? 0 : 2,
    maximumFractionDigits: currency === "NGN" ? 0 : 2,
  })}`;
}

export function formatFee(currency = "GBP") {
  return formatPrice(BOOKING_FEE_GBP, currency);
}

export function getFeeForStripe(currency = "GBP") {
  const c = CURRENCIES[currency] || CURRENCIES.GBP;
  return Math.round(BOOKING_FEE_GBP * c.rate * 100); // minor units
}
