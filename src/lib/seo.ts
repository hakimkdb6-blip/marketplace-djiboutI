export const siteName = "Souq Djibouti";
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const defaultDescription =
  "Achetez, vendez et echangez des vetements et accessoires a Djibouti. Marketplace moderne en DJF.";
export const defaultOgImage = "/og-default.svg";

export function absoluteUrl(path = "/"): string {
  return new URL(path, siteUrl).toString();
}
