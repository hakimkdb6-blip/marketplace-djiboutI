import type { Metadata } from "next";
import { SellPageClient } from "@/components/sell/SellPageClient";

export const metadata: Metadata = {
  title: "Vendre un article",
  description:
    "Publiez votre annonce sur Souq Djibouti et vendez vos vetements et accessoires en DJF.",
  alternates: { canonical: "/sell" },
  openGraph: {
    title: "Vendre un article | Souq Djibouti",
    description:
      "Publiez votre annonce sur Souq Djibouti et vendez vos vetements et accessoires en DJF.",
    url: "/sell",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vendre un article | Souq Djibouti",
    description:
      "Publiez votre annonce sur Souq Djibouti et vendez vos vetements et accessoires en DJF.",
  },
};

export default function SellPage() {
  return <SellPageClient />;
}
