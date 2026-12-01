import type { Product } from "@/types";

export function getDeclaredExchangeValue(product: Product): number {
  return product.exchangeValueDJF ?? product.priceDJF;
}

export function roundHalfUpToInteger(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  return Math.floor(abs + 0.5) * sign;
}

export function calculateExchangeCommission(requestedValue: number, offeredValue: number) {
  const commissionA = roundHalfUpToInteger(requestedValue * 0.05);
  const commissionB = roundHalfUpToInteger(offeredValue * 0.05);

  return {
    commissionA,
    commissionB,
    total: commissionA + commissionB,
  };
}
