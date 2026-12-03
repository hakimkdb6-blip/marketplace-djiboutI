import type { Conversation } from "@/types";

export const conversations: Conversation[] = [
  {
    id: "c1",
    participantIds: ["u1", "u2"],
    productId: "p2",
    lastMessage: "Parfait, je peux passer demain après-midi.",
    lastMessageAt: "2026-05-31T14:35:00Z",
    unreadCount: 2,
    online: true,
    messages: [
      {
        id: "c1-m1",
        senderId: "u2",
        content: "Bonjour Amina, la chemise blanche est-elle toujours disponible ?",
        createdAt: "2026-05-30T09:10:00Z",
        readAt: "2026-05-30T09:30:00Z",
      },
      {
        id: "c1-m2",
        senderId: "u1",
        content: "Bonjour Mohamed, oui elle est toujours disponible.",
        createdAt: "2026-05-30T09:32:00Z",
        readAt: "2026-05-30T09:40:00Z",
      },
      {
        id: "c1-m3",
        senderId: "u2",
        content: "Super. Est-ce possible de se retrouver à Balbala ?",
        createdAt: "2026-05-31T14:20:00Z",
      },
      {
        id: "c1-m4",
        senderId: "u2",
        content: "Parfait, je peux passer demain après-midi.",
        createdAt: "2026-05-31T14:35:00Z",
      },
    ],
  },
  {
    id: "c2",
    participantIds: ["u1", "u3"],
    productId: "p3",
    exchangeId: "ex-1",
    lastMessage: "Je vous envoie une proposition d'échange ce soir.",
    lastMessageAt: "2026-05-29T18:05:00Z",
    unreadCount: 0,
    online: false,
    messages: [
      {
        id: "c2-m1",
        senderId: "u1",
        content: "Bonjour Fatouma, je suis intéressée par les sneakers blanches.",
        createdAt: "2026-05-29T16:00:00Z",
        readAt: "2026-05-29T16:10:00Z",
      },
      {
        id: "c2-m2",
        senderId: "u3",
        content: "Bonjour Amina ! Elles sont en très bon état, peu portées.",
        createdAt: "2026-05-29T16:12:00Z",
        readAt: "2026-05-29T16:15:00Z",
      },
      {
        id: "c2-m3",
        senderId: "u1",
        content: "Seriez-vous ouverte à un échange ?",
        createdAt: "2026-05-29T17:40:00Z",
        readAt: "2026-05-29T17:55:00Z",
      },
      {
        id: "c2-m4",
        senderId: "u3",
        content: "Je vous envoie une proposition d'échange ce soir.",
        createdAt: "2026-05-29T18:05:00Z",
        readAt: "2026-05-29T18:20:00Z",
      },
    ],
  },
  {
    id: "c3",
    participantIds: ["u1", "u4"],
    productId: "p6",
    lastMessage: "Merci, je confirme la réception.",
    lastMessageAt: "2026-05-28T11:50:00Z",
    unreadCount: 0,
    online: true,
    messages: [
      {
        id: "c3-m1",
        senderId: "u4",
        content: "Bonjour, les lunettes sont-elles toujours disponibles ?",
        createdAt: "2026-05-27T08:15:00Z",
        readAt: "2026-05-27T08:20:00Z",
      },
      {
        id: "c3-m2",
        senderId: "u1",
        content: "Oui, elles sont disponibles. Je peux les remettre demain.",
        createdAt: "2026-05-27T08:22:00Z",
        readAt: "2026-05-27T08:25:00Z",
      },
      {
        id: "c3-m3",
        senderId: "u4",
        content: "Parfait, merci pour la confirmation.",
        createdAt: "2026-05-28T11:45:00Z",
        readAt: "2026-05-28T11:48:00Z",
      },
      {
        id: "c3-m4",
        senderId: "u1",
        content: "Merci, je confirme la réception.",
        createdAt: "2026-05-28T11:50:00Z",
        readAt: "2026-05-28T11:55:00Z",
      },
    ],
  },
  {
    id: "c4",
    participantIds: ["u1", "u2"],
    lastMessage: "D'accord, je vous tiens au courant.",
    lastMessageAt: "2026-05-26T13:00:00Z",
    unreadCount: 1,
    online: false,
    messages: [
      {
        id: "c4-m1",
        senderId: "u1",
        content: "Salut Mohamed, est-ce que tu as d'autres vestes en taille M ?",
        createdAt: "2026-05-26T12:40:00Z",
        readAt: "2026-05-26T12:45:00Z",
      },
      {
        id: "c4-m2",
        senderId: "u2",
        content: "D'accord, je vous tiens au courant.",
        createdAt: "2026-05-26T13:00:00Z",
      },
    ],
  },
];

export function getConversationById(id: string): Conversation | undefined {
  return conversations.find((c) => c.id === id);
}