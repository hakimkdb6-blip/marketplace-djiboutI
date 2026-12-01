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
    return { title: "Exchange — Souq Djibouti" };
  }

  return {
    title: `Exchange — ${product.title.fr} — Souq Djibouti`,
    description: product.description.fr,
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
