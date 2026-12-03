import type { AdminExchangeProposal, AdminReport } from "@/types";
import { calculateExchangeCommission } from "@/lib/exchange/commission";
import { dashboardExchanges } from "./dashboard";

function mapExchangeStatus(status: string): AdminExchangeProposal["status"] {
  switch (status) {
    case "pending":
      return "PENDING";
    case "accepted":
      return "ACCEPTED";
    case "rejected":
      return "REJECTED";
    case "cancelled":
      return "CANCELLED";
    case "completed":
      return "COMPLETED";
    default:
      return "PENDING";
  }
}

export const adminExchangeProposals: AdminExchangeProposal[] = dashboardExchanges.map((ex) => {
  const commission = calculateExchangeCommission(ex.requestedValueDJF, ex.offeredValueDJF);
  return {
    id: ex.id,
    proposerId: ex.otherUser.id,
    receiverId: ex.requestedProduct.seller?.id ?? "u1",
    proposerProductId: ex.offeredProduct.id,
    receiverProductId: ex.requestedProduct.id,
    proposerDeclaredValueDJF: ex.offeredValueDJF,
    receiverDeclaredValueDJF: ex.requestedValueDJF,
    proposerCommissionDJF: commission.commissionB,
    receiverCommissionDJF: commission.commissionA,
    totalCommissionDJF: commission.total,
    status: mapExchangeStatus(ex.status),
    createdAt: ex.date,
  };
});

export const adminReports: AdminReport[] = [
  {
    id: "rep-1",
    reporterId: "u2",
    reportedUserId: "u5",
    productId: "p8",
    reason: "FAKE_PRODUCT",
    description:
      "The listing photos appear copied from another website and the product description is inconsistent with the declared condition.",
    createdAt: "2026-05-28T09:20:00.000Z",
    status: "OPEN",
  },
  {
    id: "rep-2",
    reporterId: "u3",
    reportedUserId: "u2",
    orderId: "ord-3",
    reason: "ORDER_PROBLEM",
    description:
      "Buyer reported that the order confirmation was delayed and the delivery information was unclear. Needs moderation review.",
    createdAt: "2026-05-29T13:45:00.000Z",
    status: "UNDER_REVIEW",
    internalNote: "Check seller response time and delivery details. No real refund action taken.",
  },
  {
    id: "rep-3",
    reporterId: "u1",
    reportedUserId: "u6",
    exchangeId: "ex1",
    reason: "EXCHANGE_PROBLEM",
    description:
      "The declared value in the exchange proposal seems inaccurate compared with similar listings. Review requested before acceptance.",
    createdAt: "2026-05-30T08:10:00.000Z",
    status: "OPEN",
  },
  {
    id: "rep-4",
    reporterId: "u4",
    reportedUserId: "u5",
    reason: "USER_BEHAVIOR",
    description:
      "User sent repeated inappropriate messages during negotiation. Moderation team should review account behavior.",
    createdAt: "2026-05-27T17:30:00.000Z",
    status: "RESOLVED",
    internalNote: "Mock resolution: user warned and account temporarily suspended in demo state.",
  },
  {
    id: "rep-5",
    reporterId: "u6",
    productId: "p3",
    reason: "INAPPROPRIATE_CONTENT",
    description:
      "Product listing contains wording that may be inappropriate for the marketplace. Content review recommended.",
    createdAt: "2026-05-31T07:55:00.000Z",
    status: "REJECTED",
    internalNote: "Mock review: content deemed acceptable after inspection.",
  },
  {
    id: "rep-6",
    reporterId: "u2",
    reportedUserId: "u3",
    reason: "FRAUD",
    description:
      "Suspected fraudulent activity reported during a transaction discussion. No real investigation performed in this frontend demo.",
    createdAt: "2026-06-01T10:05:00.000Z",
    status: "OPEN",
  },
];