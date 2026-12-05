import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { CategorySection } from "@/components/home/CategorySection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { RecentProducts } from "@/components/home/RecentProducts";
import { HowItWorks } from "@/components/home/HowItWorks";
import { defaultDescription, siteName } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Accueil",
  description: defaultDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${siteName} | Marketplace mode a Djibouti`,
    description: defaultDescription,
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} | Marketplace mode a Djibouti`,
    description: defaultDescription,
  },
};

export default function HomePage() {
  return (
    <main>
      <Hero />
      <CategorySection />
      <FeaturedProducts />
      <RecentProducts />
      <HowItWorks />
    </main>
  );
}
