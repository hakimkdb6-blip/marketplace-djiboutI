export function formatDJF(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} DJF`;
}

export function formatDate(date: string, locale: string = "fr"): string {
  const map: Record<string, string> = {
    fr: "fr-FR",
    en: "en-US",
    ar: "ar-DJ",
    so: "so-SO",
  };
  return new Intl.DateTimeFormat(map[locale] ?? "fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}
