import type { Delivery, DeliveryStatus, TrackingEvent } from "@/types";
import { orders } from "./orders";
import { getCourierByName } from "./couriers";

type Localized = { fr: string; en: string; ar: string; so: string };

function tr(fr: string, en: string, ar: string, so: string): Localized {
  return { fr, en, ar, so };
}

function buildTrackingEvents(
  deliveryId: string,
  orderNumber: string,
  method: "SELF_ARRANGED" | "PARTNER_COURIER",
  status: DeliveryStatus,
  createdAt: string,
  updatedAt: string,
  courierName?: string,
  location?: string
): TrackingEvent[] {
  const events: TrackingEvent[] = [];
  let seq = 1;
  const mk = (st: DeliveryStatus, desc: Localized, loc?: string, at?: string): TrackingEvent => ({
    id: `${deliveryId}-e${seq++}`,
    deliveryId,
    status: st,
    description: desc,
    location: loc ?? location,
    createdAt: at ?? createdAt,
  });

  // Base timeline seed
  events.push(
    mk(
      "NOT_STARTED",
      tr(
        `Commande ${orderNumber} enregistrée. Préparation en attente.`,
        `Order ${orderNumber} recorded. Preparation pending.`,
        `تم تسجيل الطلب ${orderNumber}. التحضير قيد الانتظار.`,
        `Dalabka ${orderNumber} waa la diiwaangeliyey. Diyaarinta way sugaysaa.`
      ),
      undefined,
      createdAt
    )
  );

  if (status === "NOT_STARTED") return events;

  if (status === "CANCELLED") {
    events.push(
      mk(
        "CANCELLED",
        tr(
          "Livraison annulée (simulation).",
          "Delivery cancelled (simulation).",
          "تم إلغاء التوصيل (محاكاة).",
          "Gaarsiintu waa la joojiyey (tijaabo)."
        ),
        undefined,
        updatedAt
      )
    );
    return events;
  }

  if (status === "DELIVERY_FAILED") {
    events.push(mk("READY_FOR_PICKUP", tr("Prêt pour le retrait.", "Ready for pickup.", "جاهز للاستلام.", "Diyaar u ah qaadista."), location, updatedAt));
    events.push(
      mk(
        "DELIVERY_FAILED",
        tr(
          "Tentative de livraison échouée (simulation).",
          "Delivery attempt failed (simulation).",
          "فشلت محاولة التوصيل (محاكاة).",
          "Isku dayga gaarsiinta wuu fashilmay (tijaabo)."
        ),
        location,
        updatedAt
      )
    );
    return events;
  }

  if (status === "RETURNED") {
    events.push(mk("READY_FOR_PICKUP", tr("Prêt pour le retrait.", "Ready for pickup.", "جاهز للاستلام.", "Diyaar u ah qaadista."), location, updatedAt));
    events.push(mk("PICKED_UP", tr("Colis pris en charge.", "Package picked up.", "تم استلام الطرد.", "Xirmada waa la qaaday."), location, updatedAt));
    events.push(mk("IN_TRANSIT", tr("En transit.", "In transit.", "قيد النقل.", "Waddada ayuu ku jiraa."), location, updatedAt));
    events.push(
      mk(
        "RETURNED",
        tr(
          "Colis retourné (simulation).",
          "Package returned (simulation).",
          "تم إرجاع الطرد (محاكاة).",
          "Xirmada waa la celiyey (tijaabo)."
        ),
        location,
        updatedAt
      )
    );
    return events;
  }

  // Normal flow
  events.push(
    mk(
      "READY_FOR_PICKUP",
      method === "SELF_ARRANGED"
        ? tr("Prêt pour remise directe (accord vendeur/acheteur).", "Ready for direct handoff (seller/buyer arrangement).", "جاهز للتسليم المباشر (ترتيب البائع/المشتري).", "Diyaar u ah gacanta lagu siiyo (heshiis iibiye/iibsade).")
        : tr("Colis prêt pour enlèvement par le transporteur.", `Package ready for pickup${courierName ? ` by ${courierName}` : ""}.`, `الطرد جاهز للاستلام${courierName ? ` من قبل ${courierName}` : ""}.`, `Xirmada waa diyaar in la qaado${courierName ? ` (${courierName})` : ""}.`),
      location,
      updatedAt
    )
  );

  if (status === "READY_FOR_PICKUP") return events;

  if (method === "SELF_ARRANGED") {
    if (status === "DELIVERED") {
      events.push(
        mk(
          "DELIVERED",
          tr("Remise directe effectuée (simulation).", "Direct handoff completed (simulation).", "تم التسليم المباشر (محاكاة).", "Gacan-ku-siinta tooska ah waa la dhammaystiray (tijaabo)."),
          location,
          updatedAt
        )
      );
    }
    return events;
  }

  events.push(
    mk(
      "PICKED_UP",
      tr("Colis récupéré par le transporteur.", "Package picked up by courier.", "استلم شركة النقل الطرد.", "Gaadiidleydu xirmada wuu qaaday."),
      location,
      updatedAt
    )
  );
  if (status === "PICKED_UP") return events;

  events.push(mk("IN_TRANSIT", tr("En cours d'acheminement.", "In transit.", "قيد الشحن.", "Waddada ayuu ku jiraa."), location, updatedAt));
  if (status === "IN_TRANSIT") return events;

  events.push(mk("OUT_FOR_DELIVERY", tr("En cours de livraison finale.", "Out for delivery.", "خرج للتوصيل.", "Wuxuu u baxay gaarsiinta."), location, updatedAt));
  if (status === "OUT_FOR_DELIVERY") return events;

  events.push(
    mk(
      "DELIVERED",
      tr("Livraison effectuée (simulation).", "Delivered (simulation).", "تم التوصيل (محاكاة).", "Waa la gaarsiiyey (tijaabo)."),
      location,
      updatedAt
    )
  );
  return events;
}

function mapOrderStatusToDeliveryStatus(orderStatus: string): DeliveryStatus {
  switch (orderStatus) {
    case "PENDING":
      return "NOT_STARTED";
    case "CONFIRMED":
      return "READY_FOR_PICKUP";
    case "PROCESSING":
      return "READY_FOR_PICKUP";
    case "SHIPPED":
      return "IN_TRANSIT";
    case "DELIVERED":
      return "DELIVERED";
    case "CANCELLED":
      return "CANCELLED";
    case "REFUNDED":
      return "RETURNED";
    default:
      return "NOT_STARTED";
  }
}

export const deliveries: Delivery[] = orders.map((o) => {
  const method: "SELF_ARRANGED" | "PARTNER_COURIER" = o.deliveryMethod === "handoff" ? "SELF_ARRANGED" : "PARTNER_COURIER";
  const courier = method === "PARTNER_COURIER" ? getCourierByName(o.courierName) : undefined;
  const status = mapOrderStatusToDeliveryStatus(o.status);
  const pickupAddress =
    method === "SELF_ARRANGED"
      ? o.handoffLocation ?? "Lieu convenu (démo) / Agreed location (demo)"
      : "Adresse vendeur (démo) / Seller address (demo)";
  const deliveryAddress =
    o.deliveryAddress ??
    (method === "SELF_ARRANGED" ? (o.handoffLocation ?? "—") : "—");
  const trackingNumber = o.trackingReference ?? `SD-${o.orderNumber.replace("SD-", "TRK-")}`;
  const events = buildTrackingEvents(
    `del-${o.id}`,
    o.orderNumber,
    method,
    status,
    o.createdAt,
    o.updatedAt,
    o.courierName,
    deliveryAddress
  );

  return {
    id: `del-${o.id}`,
    orderId: o.id,
    trackingNumber,
    buyerId: o.buyerId,
    sellerId: o.sellerId,
    deliveryMethod: method,
    courierName: method === "PARTNER_COURIER" ? o.courierName : undefined,
    courierPhone: courier?.phone,
    pickupAddress,
    deliveryAddress,
    estimatedDeliveryDate: o.estimatedDeliveryDate ?? o.updatedAt,
    actualDeliveryDate: status === "DELIVERED" ? o.updatedAt : undefined,
    shippingFee: o.deliveryFeeDJF,
    status,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    trackingEvents: events,
  };
});

export function getDeliveryById(id: string): Delivery | undefined {
  return deliveries.find((d) => d.id === id || d.orderId === id);
}

export function getDeliveryByOrderId(orderId: string): Delivery | undefined {
  return deliveries.find((d) => d.orderId === orderId);
}

export function getDeliveryByTracking(trackingNumber: string): Delivery | undefined {
  const q = trackingNumber.trim().toLowerCase();
  return deliveries.find((d) => d.trackingNumber.toLowerCase() === q);
}
