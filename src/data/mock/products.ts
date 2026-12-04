import type { Product } from "@/types";
import { users } from "./users";

export const products: Product[] = [
  {
    id: "p1",
    slug: "robe-lin-beige",
    brand: "Lin & Co",
    color: {
      fr: "Beige",
      en: "Beige",
      ar: "بيج",
      so: "Beeg",
    },
    title: {
      fr: "Robe en lin beige",
      en: "Beige linen dress",
      ar: "Beige linen dress",
      so: "Beige linen dress",
    },
    description: {
      fr: "Robe légère en lin, parfaite pour le climat de Djibouti.",
      en: "Lightweight linen dress, perfect for Djibouti's climate.",
      ar: "Lightweight linen dress, perfect for Djibouti's climate.",
      so: "Lightweight linen dress, perfect for Djibouti's climate.",
    },
    priceDJF: 12500,
    exchangeValueDJF: 12000,
    condition: "like_new",
    size: "M",
    categoryId: "c1",
    listingType: "both",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=1000&fit=crop",
    ],
    seller: users[0],
    createdAt: "2026-05-10T09:00:00Z",
    featured: true,
  },
  {
    id: "p2",
    slug: "chemise-blanche-classique",
    brand: "Maison Coton",
    color: {
      fr: "Blanc",
      en: "White",
      ar: "أبيض",
      so: "Caddaan",
    },
    title: {
      fr: "Chemise blanche classique",
      en: "Classic white shirt",
      ar: "Classic white shirt",
      so: "Classic white shirt",
    },
    description: {
      fr: "Chemise coton premium, coupe moderne et élégante.",
      en: "Premium cotton shirt, modern and elegant fit.",
      ar: "Premium cotton shirt, modern and elegant fit.",
      so: "Premium cotton shirt, modern and elegant fit.",
    },
    priceDJF: 8500,
    condition: "good",
    size: "L",
    categoryId: "c2",
    listingType: "sale",
    images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=800&h=1000&fit=crop",
    ],
    seller: users[1],
    createdAt: "2026-05-12T14:30:00Z",
    featured: true,
  },
  {
    id: "p3",
    slug: "sneakers-blanches",
    brand: "Nordique",
    color: {
      fr: "Blanc",
      en: "White",
      ar: "أبيض",
      so: "Caddaan",
    },
    title: {
      fr: "Sneakers blanches minimalistes",
      en: "Minimalist white sneakers",
      ar: "Minimalist white sneakers",
      so: "Minimalist white sneakers",
    },
    description: {
      fr: "Sneakers confortables, portées quelques fois seulement.",
      en: "Comfortable sneakers, worn only a few times.",
      ar: "Comfortable sneakers, worn only a few times.",
      so: "Comfortable sneakers, worn only a few times.",
    },
    priceDJF: 15000,
    exchangeValueDJF: 14500,
    condition: "like_new",
    size: "42",
    categoryId: "c3",
    listingType: "both",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&h=1000&fit=crop",
    ],
    seller: users[2],
    createdAt: "2026-05-14T11:15:00Z",
    featured: true,
  },
  {
    id: "p4",
    slug: "sac-cuir-camel",
    brand: "Atelier Cuir",
    color: {
      fr: "Camel",
      en: "Camel",
      ar: "جملي",
      so: "Kamel",
    },
    title: {
      fr: "Sac en cuir camel",
      en: "Camel leather bag",
      ar: "Camel leather bag",
      so: "Camel leather bag",
    },
    description: {
      fr: "Sac en cuir véritable, élégant pour le quotidien.",
      en: "Genuine leather bag, elegant for everyday use.",
      ar: "Genuine leather bag, elegant for everyday use.",
      so: "Genuine leather bag, elegant for everyday use.",
    },
    priceDJF: 22000,
    condition: "good",
    size: "Unique",
    categoryId: "c4",
    listingType: "sale",
    images: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&h=1000&fit=crop",
    ],
    seller: users[3],
    createdAt: "2026-05-15T08:45:00Z",
    featured: true,
  },
  {
    id: "p5",
    slug: "montre-acier-classique",
    color: {
      fr: "Argenté",
      en: "Silver",
      ar: "فضي",
      so: "Qalin",
    },
    title: {
      fr: "Montre acier classique",
      en: "Classic steel watch",
      ar: "Classic steel watch",
      so: "Classic steel watch",
    },
    description: {
      fr: "Montre élégante en acier inoxydable, état impeccable.",
      en: "Elegant stainless steel watch, in impeccable condition.",
      ar: "Elegant stainless steel watch, in impeccable condition.",
      so: "Elegant stainless steel watch, in impeccable condition.",
    },
    priceDJF: 18500,
    exchangeValueDJF: 18000,
    condition: "like_new",
    size: "Unique",
    categoryId: "c5",
    listingType: "exchange",
    images: [
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=800&h=1000&fit=crop",
    ],
    seller: users[0],
    createdAt: "2026-05-16T16:20:00Z",
  },
  {
    id: "p6",
    slug: "lunettes-soleil-noires",
    color: {
      fr: "Noir",
      en: "Black",
      ar: "أسود",
      so: "Madow",
    },
    title: {
      fr: "Lunettes de soleil noires",
      en: "Black sunglasses",
      ar: "Black sunglasses",
      so: "Black sunglasses",
    },
    description: {
      fr: "Lunettes tendance avec protection UV, comme neuves.",
      en: "Trendy sunglasses with UV protection, like new.",
      ar: "Trendy sunglasses with UV protection, like new.",
      so: "Trendy sunglasses with UV protection, like new.",
    },
    priceDJF: 6500,
    condition: "new",
    stock: 3,
    size: "Unique",
    categoryId: "c6",
    listingType: "sale",
    images: [
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1509695507497-903c140c43b0?w=800&h=1000&fit=crop",
    ],
    seller: users[1],
    createdAt: "2026-05-17T10:00:00Z",
  },
  {
    id: "p7",
    slug: "veste-legere-sable",
    color: {
      fr: "Sable",
      en: "Sand",
      ar: "رملي",
      so: "Cammuud",
    },
    title: {
      fr: "Veste légère sable",
      en: "Light sand jacket",
      ar: "Light sand jacket",
      so: "Light sand jacket",
    },
    description: {
      fr: "Veste légère idéale pour les soirées, très bon état.",
      en: "Light jacket ideal for evenings, very good condition.",
      ar: "Light jacket ideal for evenings, very good condition.",
      so: "Light jacket ideal for evenings, very good condition.",
    },
    priceDJF: 16000,
    exchangeValueDJF: 15500,
    condition: "good",
    size: "M",
    categoryId: "c2",
    listingType: "both",
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=800&h=1000&fit=crop",
    ],
    seller: users[2],
    createdAt: "2026-05-18T13:40:00Z",
  },
  {
    id: "p8",
    slug: "robe-soiree-verte",
    color: {
      fr: "Vert",
      en: "Green",
      ar: "أخضر",
      so: "Cagaar",
    },
    title: {
      fr: "Robe de soirée verte",
      en: "Green evening dress",
      ar: "Green evening dress",
      so: "Green evening dress",
    },
    description: {
      fr: "Robe élégante pour occasions spéciales, portée une fois.",
      en: "Elegant dress for special occasions, worn once.",
      ar: "Elegant dress for special occasions, worn once.",
      so: "Elegant dress for special occasions, worn once.",
    },
    priceDJF: 24500,
    exchangeValueDJF: 24000,
    condition: "like_new",
    size: "S",
    categoryId: "c1",
    listingType: "both",
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&h=1000&fit=crop",
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&h=1000&fit=crop",
    ],
    seller: users[3],
    createdAt: "2026-05-19T09:10:00Z",
  },
];

export const featuredProducts = products.filter((p) => p.featured);
export const recentProducts = [...products]
  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  .slice(0, 4);

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function getProductsBySellerId(sellerId: string): Product[] {
  return products.filter((product) => product.seller.id === sellerId);
}

export function getSimilarProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter(
    (item) => item.id !== product.id && item.categoryId === product.categoryId,
  );
  const others = products.filter(
    (item) => item.id !== product.id && item.categoryId !== product.categoryId,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getSellerListingCount(sellerId: string): number {
  return products.filter((product) => product.seller.id === sellerId).length;
}
