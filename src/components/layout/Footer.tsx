"use client";

import Link from "next/link";
import { ShoppingBag, Globe, MessageCircle, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();

  const cols = [
    {
      title: t.footer.explore,
      links: [
        { label: t.nav.marketplace, href: "/marketplace" },
        { label: t.nav.sell, href: "/sell" },
        { label: t.nav.exchange, href: "/exchange" },
        { label: t.nav.categories, href: "/#categories" },
      ],
    },
    {
      title: t.footer.company,
      links: [
        { label: t.footer.about, href: "#" },
        { label: t.footer.contact, href: "#" },
        { label: t.footer.safety, href: "#" },
      ],
    },
    {
      title: t.footer.support,
      links: [
        { label: t.footer.help, href: "#" },
        { label: t.footer.terms, href: "#" },
        { label: t.footer.privacy, href: "#" },
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page section-space">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                <ShoppingBag size={20} strokeWidth={1.8} />
              </div>
              <span className="font-display text-lg font-semibold">{t.brand}</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-text-muted">
              {t.footer.tagline}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[Globe, MessageCircle, Mail].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-muted transition hover:border-primary/30 hover:text-primary"
                  aria-label="Social link"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {cols.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-text">{col.title}</h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-text-muted transition hover:text-text"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-sm text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {t.brand}. {t.footer.rights}</p>
          <p>{t.footer.madeFor}</p>
        </div>
      </div>
    </footer>
  );
}
