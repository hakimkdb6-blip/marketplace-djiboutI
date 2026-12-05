import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExchangePageClient } from "@/components/exchange/ExchangePageClient";
import { currentUser, getProductById, getProductsBySellerId, products } from "@/data/mock";

export function generateStaticParams() {
  return products.map((product) => ({ productId: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ productId: string }>;
}): Promise<Metadata> {
  const { productId } = await params;
  const product = getProductById(productId);

  if (!product) {
    return { title: "Echange introuvable", robots: { index: false, follow: false } };
  }

  const title = `Echange - ${product.title.fr}`;
  const description = product.description.fr;
  const url = `/exchange/${product.id}`;
  const images = product.images[0] ? [{ url: product.images[0], alt: product.title.fr }] : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images: product.images[0] ? [product.images[0]] : undefined },
  };
}

export default async function ExchangeProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const requestedProduct = getProductById(productId);

  if (!requestedProduct) {
    notFound();
  }

  const ownedProducts = getProductsBySellerId(currentUser.id);

  return (
    <ExchangePageClient
      requestedProduct={requestedProduct}
      ownedProducts={ownedProducts}
      currentUser={currentUser}
    />
  );
}
