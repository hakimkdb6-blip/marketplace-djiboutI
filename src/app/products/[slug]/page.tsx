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
    return { title: "Produit introuvable", robots: { index: false, follow: false } };
  }

  const title = product.title.fr;
  const description = product.description.fr;
  const url = `/products/${product.slug}`;
  const images = product.images[0] ? [{ url: product.images[0], alt: title }] : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images: product.images[0] ? [product.images[0]] : undefined },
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
