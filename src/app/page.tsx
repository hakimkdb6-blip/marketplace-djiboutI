import { Hero } from "@/components/home/Hero";
import { CategorySection } from "@/components/home/CategorySection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { RecentProducts } from "@/components/home/RecentProducts";
import { HowItWorks } from "@/components/home/HowItWorks";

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
