import type { Delivery, DeliveryMethod, DeliveryStatus, TrackingEvent } from "@/types";

export const DELIVERY_STATUSES: DeliveryStatus[] = [
  "NOT_STARTED",
  "READY_FOR_PICKUP",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "DELIVERY_FAILED",
  "RETURNED",
  "CANCELLED",
];

const COURIER_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  NOT_STARTED: ["READY_FOR_PICKUP", "CANCELLED"],
  READY_FOR_PICKUP: ["PICKED_UP", "CANCELLED", "DELIVERY_FAILED"],
  PICKED_UP: ["IN_TRANSIT", "DELIVERY_FAILED", "RETURNED"],
  IN_TRANSIT: ["OUT_FOR_DELIVERY", "DELIVERY_FAILED", "RETURNED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "DELIVERY_FAILED", "RETURNED"],
  DELIVERED: [],
  DELIVERY_FAILED: ["RETURNED", "CANCELLED", "READY_FOR_PICKUP"],
  RETURNED: [],
  CANCELLED: [],
};

const SELF_ARRANGED_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  NOT_STARTED: ["READY_FOR_PICKUP", "CANCELLED"],
  READY_FOR_PICKUP: ["DELIVERED", "CANCELLED"],
  PICKED_UP: [],
  IN_TRANSIT: [],
  OUT_FOR_DELIVERY: [],
  DELIVERED: [],
  DELIVERY_FAILED: ["CANCELLED"],
  RETURNED: [],
  CANCELLED: [],
};

export function getAllowedDeliveryTransitions(status: DeliveryStatus, method: DeliveryMethod): DeliveryStatus[] {
  return (method === "SELF_ARRANGED" ? SELF_ARRANGED_TRANSITIONS : COURIER_TRANSITIONS)[status] ?? [];
}

export function canTransitionDelivery(status: DeliveryStatus, next: DeliveryStatus, method: DeliveryMethod): boolean {
  return getAllowedDeliveryTransitions(status, method).includes(next);
}

export function deliveryStatusTone(status: DeliveryStatus): "default" | "primary" | "accent" | "success" | "muted" {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "CANCELLED":
    case "RETURNED":
    case "DELIVERY_FAILED":
      return "muted";
    case "NOT_STARTED":
      return "default";
    case "READY_FOR_PICKUP":
    case "PICKED_UP":
      return "accent";
    case "IN_TRANSIT":
    case "OUT_FOR_DELIVERY":
      return "primary";
    default:
      return "default";
  }
}

export function isDeliveryActive(status: DeliveryStatus): boolean {
  return !["DELIVERED", "CANCELLED", "RETURNED", "DELIVERY_FAILED"].includes(status);
}

export function deliveryTimelineSteps(method: DeliveryMethod): DeliveryStatus[] {
  return method === "SELF_ARRANGED"
    ? ["NOT_STARTED", "READY_FOR_PICKUP", "DELIVERED"]
    : ["NOT_STARTED", "READY_FOR_PICKUP", "PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED"];
}

type Localized = { fr: string; en: string; ar: string; so: string };
function tr(fr: string, en: string, ar: string, so: string): Localized { return { fr, en, ar, so }; }

export function makeTrackingEvent(delivery: Delivery, status: DeliveryStatus, location?: string): TrackingEvent {
  const descriptions: Record<DeliveryStatus, Localized> = {
    NOT_STARTED: tr("Livraison non démarrée.", "Delivery not started.", "لم تبدأ عملية التوصيل.", "Gaarsiintu ma bilaaban."),
    READY_FOR_PICKUP: tr("Prêt pour retrait/remise.", "Ready for pickup/handoff.", "جاهز للاستلام/التسليم.", "Diyaar u ah qaadista/gacan-ku-siinta."),
    PICKED_UP: tr("Colis pris en charge.", "Package picked up.", "تم استلام الطرد.", "Xirmada waa la qaaday."),
    IN_TRANSIT: tr("Colis en transit.", "Package in transit.", "الطرد قيد النقل.", "Xirmadu waddada ayay ku jirtaa."),
    OUT_FOR_DELIVERY: tr("En cours de livraison.", "Out for delivery.", "خرج للتوصيل.", "Gaarsiinta ayuu u baxay."),
    DELIVERED: tr("Livraison effectuée.", "Delivered.", "تم التوصيل.", "Waa la gaarsiiyey."),
    DELIVERY_FAILED: tr("Échec de livraison.", "Delivery failed.", "فشل التوصيل.", "Gaarsiintu way fashilantay."),
    RETURNED: tr("Colis retourné.", "Package returned.", "تم إرجاع الطرد.", "Xirmada waa la celiyey."),
    CANCELLED: tr("Livraison annulée.", "Delivery cancelled.", "تم إلغاء التوصيل.", "Gaarsiinta waa la joojiyey."),
  };
  return {
    id: `${delivery.id}-e${delivery.trackingEvents.length + 1}-${Date.now()}`,
    deliveryId: delivery.id,
    status,
    description: descriptions[status],
    location,
    createdAt: new Date().toISOString(),
  };
}

export function applyDeliveryStatusUpdate(delivery: Delivery, next: DeliveryStatus, location?: string): Delivery | null {
  if (!canTransitionDelivery(delivery.status, next, delivery.deliveryMethod)) return null;
  const now = new Date().toISOString();
  const event = makeTrackingEvent(delivery, next, location);
  return {
    ...delivery,
    status: next,
    updatedAt: now,
    actualDeliveryDate: next === "DELIVERED" ? now : delivery.actualDeliveryDate,
    trackingEvents: [...delivery.trackingEvents, event],
  };
}
