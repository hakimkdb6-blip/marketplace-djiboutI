export type Locale = "fr" | "en" | "ar" | "so";

export type ListingType = "sale" | "exchange" | "both";
export type ProductCondition = "new" | "like_new" | "good" | "fair";
export type ExchangeProposalStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export interface Category {
  id: string;
  name: Record<Locale, string>;
  icon: string;
  image: string;
  count: number;
}

export type UserAccountStatus = "ACTIVE" | "SUSPENDED";

export interface User {
  id: string;
  name: string;
  avatar: string;
  location: string;
  rating: number;
  verified: boolean;
  email?: string;
  phone?: string;
  registeredAt?: string;
  status?: UserAccountStatus;
}

export type ProductListingStatus = "active" | "inactive" | "pending" | "sold";
export type DashboardExchangeStatus = ExchangeProposalStatus;

export interface DashboardExchange {
  id: string;
  otherUser: User;
  requestedProduct: Product;
  offeredProduct: Product;
  requestedValueDJF: number;
  offeredValueDJF: number;
  date: string;
  status: DashboardExchangeStatus;
}

export type DashboardActivityType =
  | "listing_created"
  | "exchange_received"
  | "favorite_added"
  | "exchange_accepted";

export interface DashboardActivity {
  id: string;
  type: DashboardActivityType;
  date: string;
  productId?: string;
  exchangeId?: string;
  actorName?: string;
}

export interface DashboardUserProfile {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  avatar: string;
  bio: string;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt?: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  productId?: string;
  exchangeId?: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  online?: boolean;
  messages: Message[];
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type OrderPaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type OrderDeliveryMethod = "handoff" | "courier";

export type DeliveryMethod = "SELF_ARRANGED" | "PARTNER_COURIER";

export type DeliveryStatus =
  | "NOT_STARTED"
  | "READY_FOR_PICKUP"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "DELIVERY_FAILED"
  | "RETURNED"
  | "CANCELLED";

export interface TrackingEvent {
  id: string;
  deliveryId: string;
  status: DeliveryStatus;
  description: Record<Locale, string>;
  location?: string;
  createdAt: string;
}

export interface Courier {
  id: string;
  name: string;
  phone: string;
  serviceArea: string;
  status: "active" | "inactive";
}

export interface Delivery {
  id: string;
  orderId: string;
  trackingNumber: string;
  buyerId: string;
  sellerId: string;
  deliveryMethod: DeliveryMethod;
  courierName?: string;
  courierPhone?: string;
  pickupAddress: string;
  deliveryAddress: string;
  estimatedDeliveryDate: string;
  actualDeliveryDate?: string;
  shippingFee: number;
  status: DeliveryStatus;
  createdAt: string;
  updatedAt: string;
  trackingEvents: TrackingEvent[];
}

export interface OrderItem {
  productId: string;
  title: Record<Locale, string>;
  image: string;
  categoryId: string;
  condition: ProductCondition;
  quantity: number;
  unitPriceDJF: number;
  subtotalDJF: number;
}


export interface CartItem {
  id: string;
  productId: string;
  productTitle: Record<Locale, string>;
  productImage: string;
  sellerId: string;
  sellerName: string;
  unitPrice: number;
  quantity: number;
  availableQuantity: number;
  condition: ProductCondition;
  listingType: ListingType;
  categoryId: string;
}

export interface CheckoutCustomer {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  instructions: string;
}

export type PaymentMethod = "MOBILE_MONEY" | "BANK_CARD" | "CASH_ON_DELIVERY";

export interface PaymentDetails {
  mobilePhone?: string;
  cardholderName?: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
}

export type DiscountType = "PERCENTAGE" | "FIXED";

export interface Coupon {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minPurchaseDJF: number;
  maxDiscountDJF?: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface AppliedCoupon {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  discountAmountDJF: number;
}

export interface CheckoutReceipt {
  id: string;
  orderIds: string[];
  customer: CheckoutCustomer;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: OrderPaymentStatus;
  subtotalDJF: number;
  discountDJF: number;
  couponCode?: string;
  shippingFeeDJF: number;
  totalDJF: number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  sellerId: string;
  items: OrderItem[];
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  paymentMethod: string;
  subtotalDJF: number;
  discountDJF?: number;
  couponCode?: string;
  deliveryFeeDJF: number;
  totalDJF: number;
  deliveryMethod: OrderDeliveryMethod;
  deliveryAddress?: string;
  handoffLocation?: string;
  courierName?: string;
  trackingReference?: string;
  estimatedDeliveryDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  priceDJF: number;
  exchangeValueDJF?: number;
  condition: ProductCondition;
  size: string;
  categoryId: string;
  listingType: ListingType;
  images: string[];
  seller: User;
  createdAt: string;
  featured?: boolean;
  /** Sale stock for new items. Second-hand listings are always limited to 1. */
  stock?: number;
  brand?: string;
  color?: Record<Locale, string>;
  status?: ProductListingStatus;
}

export type NotificationType =
  | "NEW_MESSAGE"
  | "NEW_EXCHANGE_PROPOSAL"
  | "EXCHANGE_ACCEPTED"
  | "EXCHANGE_REJECTED"
  | "EXCHANGE_CANCELLED"
  | "ORDER_CONFIRMED"
  | "ORDER_SHIPPED"
  | "ORDER_DELIVERED"
  | "PRODUCT_FAVORITED";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  targetUrl?: string;
  relatedProductId?: string;
  relatedOrderId?: string;
  relatedConversationId?: string;
  relatedExchangeId?: string;
}

export type ReviewStatus = "PUBLISHED" | "PENDING" | "HIDDEN";

export interface Review {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewedUserId: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
  sellerResponse?: string;
  status: ReviewStatus;
}

export type AdminProductStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED"
  | "SOLD"
  | "EXCHANGED";

export type AdminExchangeStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export interface AdminExchangeProposal {
  id: string;
  proposerId: string;
  receiverId: string;
  proposerProductId: string;
  receiverProductId: string;
  proposerDeclaredValueDJF: number;
  receiverDeclaredValueDJF: number;
  proposerCommissionDJF: number;
  receiverCommissionDJF: number;
  totalCommissionDJF: number;
  status: AdminExchangeStatus;
  createdAt: string;
  note?: string;
}

export type ReportType =
  | "FRAUD"
  | "FAKE_PRODUCT"
  | "INAPPROPRIATE_CONTENT"
  | "USER_BEHAVIOR"
  | "ORDER_PROBLEM"
  | "EXCHANGE_PROBLEM"
  | "OTHER";

export type ReportStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "REJECTED";

export interface AdminReport {
  id: string;
  reporterId: string;
  reportedUserId?: string;
  productId?: string;
  orderId?: string;
  exchangeId?: string;
  reason: ReportType;
  description: string;
  createdAt: string;
  status: ReportStatus;
  internalNote?: string;
}
