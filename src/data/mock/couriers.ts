import type { Courier } from "@/types";

export const couriers: Courier[] = [
  {
    id: "c1",
    name: "Djibouti Express",
    phone: "+253 77 11 22 33",
    serviceArea: "Djibouti Ville & Balbala",
    status: "active",
  },
  {
    id: "c2",
    name: "Red Sea Logistics",
    phone: "+253 77 44 55 66",
    serviceArea: "Djibouti Ville, Haramous, Djibouti",
    status: "active",
  },
  {
    id: "c3",
    name: "Horn Courier",
    phone: "+253 77 88 99 00",
    serviceArea: "Balbala & surrounding areas",
    status: "active",
  },
];

export function getCourierById(id: string): Courier | undefined {
  return couriers.find((c) => c.id === id);
}

export function getCourierByName(name?: string): Courier | undefined {
  if (!name) return undefined;
  return couriers.find((c) => c.name.toLowerCase() === name.toLowerCase());
}
