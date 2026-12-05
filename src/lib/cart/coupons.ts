import type { AppliedCoupon, Coupon } from "@/types";

export type CouponErrorCode =
  | "invalid"
  | "inactive"
  | "expired"
  | "not_started"
  | "usage_limit"
  | "min_purchase";

export type CouponValidationResult =
  | { ok: true; coupon: Coupon; discountAmountDJF: number }
  | { ok: false; error: CouponErrorCode };

function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

export function calculateDiscountAmount(
  coupon: Pick<Coupon, "discountType" | "discountValue" | "maxDiscountDJF">,
  subtotalDJF: number,
): number {
  const subtotal = Math.max(0, Math.round(subtotalDJF));
  let discount = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discount = Math.floor((subtotal * Math.round(coupon.discountValue)) / 100);
    if (typeof coupon.maxDiscountDJF === "number") {
      discount = Math.min(discount, Math.round(coupon.maxDiscountDJF));
    }
  } else {
    discount = Math.round(coupon.discountValue);
  }
  return Math.max(0, Math.min(discount, subtotal));
}

export function validateCoupon(
  code: string,
  subtotalDJF: number,
  coupons: Coupon[],
  now = new Date(),
): CouponValidationResult {
  const normalized = normalizeCode(code);
  if (!normalized) return { ok: false, error: "invalid" };

  const coupon = coupons.find((c) => normalizeCode(c.code) === normalized);
  if (!coupon) return { ok: false, error: "invalid" };
  if (!coupon.active) return { ok: false, error: "inactive" };

  const start = new Date(coupon.startDate).getTime();
  const end = new Date(coupon.endDate).getTime();
  const current = now.getTime();
  if (Number.isFinite(start) && current < start) return { ok: false, error: "not_started" };
  if (Number.isFinite(end) && current > end) return { ok: false, error: "expired" };
  if (coupon.usedCount >= coupon.usageLimit) return { ok: false, error: "usage_limit" };

  const subtotal = Math.max(0, Math.round(subtotalDJF));
  if (subtotal < Math.round(coupon.minPurchaseDJF)) {
    return { ok: false, error: "min_purchase" };
  }

  const discountAmountDJF = calculateDiscountAmount(coupon, subtotal);
  return { ok: true, coupon, discountAmountDJF };
}

export function toAppliedCoupon(
  coupon: Coupon,
  discountAmountDJF: number,
): AppliedCoupon {
  return {
    id: coupon.id,
    code: normalizeCode(coupon.code),
    discountType: coupon.discountType,
    discountValue: Math.round(coupon.discountValue),
    discountAmountDJF: Math.max(0, Math.round(discountAmountDJF)),
  };
}

export function allocateDiscountBySubtotal(
  subtotalsDJF: number[],
  discountDJF: number,
): number[] {
  const total = subtotalsDJF.reduce((sum, v) => sum + Math.max(0, Math.round(v)), 0);
  const discount = Math.max(0, Math.min(Math.round(discountDJF), total));
  if (total <= 0 || discount === 0) return subtotalsDJF.map(() => 0);

  const raw = subtotalsDJF.map((v) => (Math.max(0, Math.round(v)) * discount) / total);
  const floors = raw.map((v) => Math.floor(v));
  let remainder = discount - floors.reduce((sum, v) => sum + v, 0);
  const order = raw
    .map((v, i) => ({ i, frac: v - floors[i] }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);

  for (let j = 0; j < order.length && remainder > 0; j += 1) {
    floors[order[j].i] += 1;
    remainder -= 1;
  }
  return floors.map((v, i) => Math.min(v, Math.max(0, Math.round(subtotalsDJF[i]))));
}
