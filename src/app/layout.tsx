import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { NotificationsProvider } from "@/components/dashboard/notifications/NotificationsContext";
import { ReviewsProvider } from "@/components/dashboard/reviews/ReviewsContext";
import { OrdersProvider } from "@/components/dashboard/orders/OrdersContext";
import { CartProvider } from "@/components/cart/CartContext";
import { defaultDescription, siteName, siteUrl } from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | Marketplace mode a Djibouti`,
    template: `%s | ${siteName}`,
  },
  description: defaultDescription,
  applicationName: siteName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName,
    title: `${siteName} | Marketplace mode a Djibouti`,
    description: defaultDescription,
    url: "/",
    locale: "fr_FR",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} | Marketplace mode a Djibouti`,
    description: defaultDescription,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem("souq-theme");
    var dark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var root = document.documentElement;
    root.dataset.theme = dark ? "dark" : "light";
    root.style.colorScheme = dark ? "dark" : "light";
  } catch {
    document.documentElement.dataset.theme = "light";
    document.documentElement.style.colorScheme = "light";
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      dir="ltr"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-bg text-text antialiased">
        <ThemeProvider>
          <LocaleProvider>
            <NotificationsProvider>
              <CartProvider>
                <OrdersProvider>
                  <ReviewsProvider>
                    <div className="flex min-h-screen flex-col">
                      <Header />
                      <div className="flex-1">{children}</div>
                      <Footer />
                    </div>
                  </ReviewsProvider>
                </OrdersProvider>
              </CartProvider>
            </NotificationsProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
