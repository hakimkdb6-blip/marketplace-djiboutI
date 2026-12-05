import type { Metadata } from "next";
import { MarketplaceClient } from "@/components/marketplace/MarketplaceClient";

export const metadata: Metadata = {
  title: "Marketplace",
  description:
    "Decouvrez des vetements et accessoires a Djibouti. Achetez neuf ou seconde main en DJF sur Souq Djibouti.",
  alternates: { canonical: "/marketplace" },
  openGraph: {
    title: "Marketplace | Souq Djibouti",
    description:
      "Decouvrez des vetements et accessoires a Djibouti. Achetez neuf ou seconde main en DJF sur Souq Djibouti.",
    url: "/marketplace",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Marketplace | Souq Djibouti",
    description:
      "Decouvrez des vetements et accessoires a Djibouti. Achetez neuf ou seconde main en DJF sur Souq Djibouti.",
  },
};

export default function MarketplacePage() {
  return <MarketplaceClient />;
}
