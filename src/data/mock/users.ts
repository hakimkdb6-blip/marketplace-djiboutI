import type { User } from "@/types";

export const users: User[] = [
  {
    id: "u1",
    name: "Amina Hassan",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop&crop=face",
    location: "Djibouti Ville",
    rating: 4.9,
    verified: true,
    email: "amina.hassan@example.dj",
    phone: "+253 77 12 34 56",
    registeredAt: "2026-01-15T09:00:00.000Z",
    status: "ACTIVE",
  },
  {
    id: "u2",
    name: "Mohamed Ali",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop&crop=face",
    location: "Balbala",
    rating: 4.7,
    verified: true,
    email: "mohamed.ali@example.dj",
    phone: "+253 77 23 45 67",
    registeredAt: "2026-02-02T11:30:00.000Z",
    status: "ACTIVE",
  },
  {
    id: "u3",
    name: "Fatouma Omar",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=128&h=128&fit=crop&crop=face",
    location: "Haramous",
    rating: 4.8,
    verified: false,
    email: "fatouma.omar@example.dj",
    phone: "+253 77 34 56 78",
    registeredAt: "2026-02-20T14:15:00.000Z",
    status: "ACTIVE",
  },
  {
    id: "u4",
    name: "Youssouf Aden",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=face",
    location: "Djibouti Ville",
    rating: 5.0,
    verified: true,
    email: "youssouf.aden@example.dj",
    phone: "+253 77 45 67 89",
    registeredAt: "2026-03-05T08:45:00.000Z",
    status: "ACTIVE",
  },
  {
    id: "u5",
    name: "Khadra Moussa",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=128&h=128&fit=crop&crop=face",
    location: "Arta",
    rating: 4.5,
    verified: false,
    email: "khadra.moussa@example.dj",
    phone: "+253 77 56 78 90",
    registeredAt: "2026-03-18T10:20:00.000Z",
    status: "SUSPENDED",
  },
  {
    id: "u6",
    name: "Ibrahim Youssouf",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=128&h=128&fit=crop&crop=face",
    location: "Obock",
    rating: 4.2,
    verified: false,
    email: "ibrahim.youssouf@example.dj",
    phone: "+253 77 67 89 01",
    registeredAt: "2026-04-01T16:00:00.000Z",
    status: "ACTIVE",
  },
];

// Mock authenticated user for frontend-only flows.
export const currentUser: User = users[0];

export function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id);
}
