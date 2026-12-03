import type { User } from "@/types";

export const users: User[] = [
  {
    id: "u1",
    name: "Amina Hassan",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop&crop=face",
    location: "Djibouti Ville",
    rating: 4.9,
    verified: true,
  },
  {
    id: "u2",
    name: "Mohamed Ali",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop&crop=face",
    location: "Balbala",
    rating: 4.7,
    verified: true,
  },
  {
    id: "u3",
    name: "Fatouma Omar",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=128&h=128&fit=crop&crop=face",
    location: "Haramous",
    rating: 4.8,
    verified: false,
  },
  {
    id: "u4",
    name: "Youssouf Aden",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=face",
    location: "Djibouti Ville",
    rating: 5.0,
    verified: true,
  },
];

// Mock authenticated user for frontend-only flows.
export const currentUser: User = users[0];

export function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id);
}
