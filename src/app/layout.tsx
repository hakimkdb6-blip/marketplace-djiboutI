import type { Metadata } from "next";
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
  title: "Souq Djibouti — Marketplace mode",
  description:
    "Achetez, vendez et échangez des vêtements et accessoires à Djibouti. Marketplace moderne en DJF.",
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
