import type { DashboardActivity, DashboardExchange, DashboardUserProfile, Product } from "@/types";
import { currentUser, users } from "./users";
import { getProductById } from "./products";

function requireProduct(id: string): Product {
  const product = getProductById(id);
  if (!product) throw new Error(`Missing mock product: ${id}`);
  return { ...product, seller: currentUser, status: product.status ?? "active" };
}

export const dashboardUserProducts: Product[] = [
  { ...requireProduct("p1"), status: "active" },
  { ...requireProduct("p5"), status: "active" },
  {
    ...requireProduct("p8"),
    id: "p8-own",
    slug: "robe-soiree-verte-own",
    status: "pending",
  },
];

export const dashboardExchanges: DashboardExchange[] = [
  {
    id: "ex1",
    otherUser: users[1],
    requestedProduct: dashboardUserProducts[0],
    offeredProduct: { ...getProductById("p2")!, status: "active" },
    requestedValueDJF: 12000,
    offeredValueDJF: 8500,
    date: "2026-05-28T10:30:00Z",
    status: "pending",
  },
  {
    id: "ex2",
    otherUser: users[2],
    requestedProduct: dashboardUserProducts[1],
    offeredProduct: { ...getProductById("p3")!, status: "active" },
    requestedValueDJF: 18000,
    offeredValueDJF: 14500,
    date: "2026-05-25T14:15:00Z",
    status: "accepted",
  },
  {
    id: "ex3",
    otherUser: users[3],
    requestedProduct: dashboardUserProducts[2],
    offeredProduct: { ...getProductById("p4")!, status: "active" },
    requestedValueDJF: 24000,
    offeredValueDJF: 22000,
    date: "2026-05-22T09:00:00Z",
    status: "completed",
  },
  {
    id: "ex4",
    otherUser: users[1],
    requestedProduct: dashboardUserProducts[0],
    offeredProduct: { ...getProductById("p7")!, status: "active" },
    requestedValueDJF: 12000,
    offeredValueDJF: 15500,
    date: "2026-05-20T16:45:00Z",
    status: "rejected",
  },
];

export const dashboardFavoriteIds: string[] = ["p2", "p3", "p4", "p7"];

export const dashboardActivities: DashboardActivity[] = [
  { id: "a1", type: "exchange_received", date: "2026-05-28T10:30:00Z", exchangeId: "ex1", actorName: users[1].name },
  { id: "a2", type: "listing_created", date: "2026-05-19T09:10:00Z", productId: "p8-own" },
  { id: "a3", type: "exchange_accepted", date: "2026-05-25T15:00:00Z", exchangeId: "ex2", actorName: currentUser.name },
  { id: "a4", type: "favorite_added", date: "2026-05-18T12:00:00Z", productId: "p2" },
  { id: "a5", type: "listing_created", date: "2026-05-16T16:20:00Z", productId: "p5" },
];


export const dashboardProfile: DashboardUserProfile = {
  fullName: currentUser.name,
  email: "amina.hassan@example.dj",
  phone: "+253 77 12 34 56",
  location: currentUser.location,
  avatar: currentUser.avatar,
  bio: "Passionnée de mode durable et d'échanges locaux à Djibouti.",
};

/** Delivery details already used for Amina's mock orders. */
export const currentUserDelivery = {
  address: "Quartier 7, Djibouti Ville",
  city: currentUser.location,
};
