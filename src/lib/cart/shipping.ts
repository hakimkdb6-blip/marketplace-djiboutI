import type { DeliveryMethod } from "@/types";

/**
 * Flat partner-courier fee in DJF, charged once per seller shipment.
 * Self-arranged handoff is always 0. Exchange commission is never included.
 */
export const PARTNER_COURIER_FEE_DJF = 500;

/** Mock window used by existing courier orders (about 2–4 days). */
export const PARTNER_COURIER_ETA_DAYS = { min: 2, max: 4 };

export function calculateShippingFee(method: DeliveryMethod, sellerCount: number): number {
  if (method !== "PARTNER_COURIER") return 0;
  const sellers = Math.max(0, Math.floor(sellerCount));
  return PARTNER_COURIER_FEE_DJF * sellers;
}

export function grandTotal(subtotalDJF: number, shippingFeeDJF: number): number {
  return Math.round(subtotalDJF) + Math.round(shippingFeeDJF);
}

export function sellerCount(sellerIds: string[]): number {
  return new Set(sellerIds).size;
}

export function estimatedCourierDate(from = new Date()): string {
  const date = new Date(from);
  date.setUTCDate(date.getUTCDate() + 3);
  return date.toISOString();
}
