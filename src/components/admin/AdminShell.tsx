"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  ArrowLeftRight,
  Truck,
  Star,
  Flag,
  Settings,
  LogOut,
  Menu,
  X,
  Store,
  ChevronRight,
  Shield,
  UserCircle2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, key: "overview" as const },
  { href: "/admin/users", icon: Users, key: "users" as const },
  { href: "/admin/products", icon: Package, key: "products" as const },
  { href: "/admin/orders", icon: ShoppingBag, key: "orders" as const },
  { href: "/admin/exchanges", icon: ArrowLeftRight, key: "exchanges" as const },
  { href: "/admin/deliveries", icon: Truck, key: "deliveries" as const },
  { href: "/admin/reviews", icon: Star, key: "reviews" as const },
  { href: "/admin/reports", icon: Flag, key: "reports" as const },
  { href: "/admin/settings", icon: Settings, key: "settings" as const },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const activeItem = navItems.find((i) => isActive(i.href));
  const pageTitle = activeItem ? t.admin.nav[activeItem.key] : t.admin.nav.overview;

  function handleLogout() {
    setLogoutOpen(false);
    setMobileOpen(false);
    setProfileOpen(false);
    router.push("/");
  }

  const NavContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-5 py-5">
        <Link href="/admin" className="inline-flex items-center gap-2" onClick={onNavigate}>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white font-display text-sm font-semibold">
            SD
          </span>
          <div className="min-w-0">
            <p className="font-display text-base font-semibold text-text">{t.brand}</p>
            <p className="text-xs text-text-muted">{t.admin.layout.eyebrow}</p>
          </div>
        </Link>
      </div>

      <div className="px-4 py-4">
        <div className="flex items-center gap-3 rounded-xl bg-surface-alt p-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Shield size={18} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-text">{t.admin.layout.adminName}</p>
            <p className="truncate text-xs text-text-muted">{t.admin.layout.adminRole}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2" aria-label={t.admin.layout.title}>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-primary-soft text-primary"
                      : "text-text-muted hover:bg-surface-alt hover:text-text"
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span className="flex-1">{t.admin.nav[item.key]}</span>
                  {active && <ChevronRight size={14} className="rtl:rotate-180 opacity-60" aria-hidden="true" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-1 border-t border-border px-3 py-4">
        <Link
          href="/marketplace"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-text-muted transition hover:bg-surface-alt hover:text-text"
        >
          <Store size={18} aria-hidden="true" />
          <span>{t.admin.nav.backToSite}</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setLogoutOpen(true);
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger transition hover:bg-danger/5"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>{t.admin.nav.logout}</span>
        </button>
      </div>
    </div>
  );

  const breadcrumbs = [
    { label: t.admin.layout.eyebrow, href: "/admin" },
    ...(activeItem && activeItem.href !== "/admin" ? [{ label: pageTitle, href: activeItem.href }] : []),
  ];

  return (
    <div className="min-h-[calc(100vh-72px)] bg-bg">
      <div className="container-page py-6 lg:py-8">
        <div className="flex gap-6">
          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-24 card-base overflow-hidden" style={{ maxHeight: "calc(100vh - 7rem)" }}>
              {NavContent({})}
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text transition hover:bg-surface-alt lg:hidden"
                  aria-label={t.admin.layout.openMenu}
                >
                  <Menu size={20} aria-hidden="true" />
                </button>
                <div className="min-w-0">
                  <nav aria-label="Breadcrumb" className="mb-1">
                    <ol className="flex flex-wrap items-center gap-1 text-xs text-text-muted">
                      {breadcrumbs.map((b, i) => (
                        <li key={b.href} className="inline-flex items-center gap-1">
                          {i > 0 && <ChevronRight size={12} className="rtl:rotate-180" aria-hidden="true" />}
                          {i === breadcrumbs.length - 1 ? (
                            <span className="font-medium text-text">{b.label}</span>
                          ) : (
                            <Link href={b.href} className="hover:text-primary transition">{b.label}</Link>
                          )}
                        </li>
                      ))}
                    </ol>
                  </nav>
                  <p className="truncate font-display text-lg font-semibold text-text sm:text-xl">{pageTitle}</p>
                </div>
              </div>

              <div className="relative self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-sm text-text hover:bg-surface-alt transition"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                >
                  <UserCircle2 size={18} aria-hidden="true" />
                  <span className="hidden sm:inline">{t.admin.layout.adminName}</span>
                </button>
                {profileOpen && (
                  <div className="absolute end-0 mt-2 w-56 rounded-xl border border-border bg-surface p-2 shadow-lg z-20" role="menu">
                    <div className="px-3 py-2 border-b border-border mb-1">
                      <p className="text-sm font-medium text-text">{t.admin.layout.adminName}</p>
                      <p className="text-xs text-text-muted">{t.admin.layout.adminRole}</p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { setProfileOpen(false); setLogoutOpen(true); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger/5"
                    >
                      <LogOut size={16} aria-hidden="true" />
                      {t.admin.nav.logout}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="mb-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-text">
              <p className="font-medium">{t.admin.layout.simulatedNotice}</p>
            </div>

            {children}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 start-0 w-[min(20rem,calc(100vw-1.5rem))] border-e border-border bg-surface shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute end-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full text-text-muted hover:bg-surface-alt"
              aria-label={t.admin.layout.closeMenu}
            >
              <X size={18} aria-hidden="true" />
            </button>
            {NavContent({ onNavigate: () => setMobileOpen(false) })}
          </div>
        </div>
      )}

      {logoutOpen && (
        <DashboardConfirmDialog
          title={t.admin.layout.logoutTitle}
          body={t.admin.layout.logoutBody}
          confirmLabel={t.admin.layout.logoutConfirm}
          cancelLabel={t.admin.layout.logoutCancel}
          onConfirm={handleLogout}
          onCancel={() => setLogoutOpen(false)}
        />
      )}
    </div>
  );
}
