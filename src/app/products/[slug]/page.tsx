import type { Metadata } from "next";
import {
  getProductBySlug,
  getSimilarProducts,
  getSellerListingCount,
  products,
} from "@/data/mock";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductNotFound } from "@/components/product/ProductNotFound";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return { title: "Produit introuvable — Souq Djibouti" };
  }

  return {
    title: `${product.title.fr} — Souq Djibouti`,
    description: product.description.fr,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return <ProductNotFound />;
  }

  return (
    <ProductDetailClient
      key={product.slug}
      product={product}
      similarProducts={getSimilarProducts(product)}
      listingCount={getSellerListingCount(product.seller.id)}
    />
  );
}
