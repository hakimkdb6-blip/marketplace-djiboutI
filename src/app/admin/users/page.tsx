"use client";

import { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { users as initialUsers } from "@/data/mock";
import type { User, UserAccountStatus } from "@/types";

type Filter = "all" | "ACTIVE" | "SUSPENDED";
type Sort = "registrationDate" | "name";

export default function AdminUsersPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<User[]>(initialUsers);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("registrationDate");
  const [detail, setDetail] = useState<User | null>(null);
  const [confirm, setConfirm] = useState<{ user: User; next: UserAccountStatus } | null>(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list = items.filter((u) => {
      const status = u.status ?? "ACTIVE";
      if (filter !== "all" && status !== filter) return false;
      if (!query) return true;
      return u.name.toLowerCase().includes(query) || (u.email ?? "").toLowerCase().includes(query);
    });
    list = [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      return new Date(b.registeredAt ?? 0).getTime() - new Date(a.registeredAt ?? 0).getTime();
    });
    return list;
  }, [items, q, filter, sort]);

  function applyStatus() {
    if (!confirm) return;
    setItems((prev) => prev.map((u) => (u.id === confirm.user.id ? { ...u, status: confirm.next } : u)));
    setDetail((d) => (d?.id === confirm.user.id ? { ...d, status: confirm.next } : d));
    setConfirm(null);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{t.admin.users.title}</h1>
        <p className="text-sm text-text-muted">{t.admin.users.subtitle}</p>
      </div>

      <div className="card-base p-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.admin.users.searchPlaceholder} className="w-full rounded-xl border border-border bg-surface ps-9 pe-3 py-2.5 text-sm" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm" aria-label={t.admin.common.filter}>
          <option value="all">{t.admin.users.filters.all}</option>
          <option value="ACTIVE">{t.admin.users.filters.active}</option>
          <option value="SUSPENDED">{t.admin.users.filters.suspended}</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm" aria-label="Sort">
          <option value="registrationDate">{t.admin.users.sort.registrationDate}</option>
          <option value="name">{t.admin.users.sort.name}</option>
        </select>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-surface-alt text-text-muted">
            <tr>
              <th className="text-start px-4 py-3 font-medium">{t.admin.users.columns.avatar}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.users.columns.name}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.users.columns.email}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.users.columns.phone}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.users.columns.location}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.users.columns.registrationDate}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.users.columns.status}</th>
              <th className="text-end px-4 py-3 font-medium">{t.admin.users.columns.actions}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const status = u.status ?? "ACTIVE";
              return (
                <tr key={u.id} className="border-t border-border/60">
                  <td className="px-4 py-3"><img src={u.avatar} alt="" className="h-9 w-9 rounded-full object-cover" /></td>
                  <td className="px-4 py-3 font-medium text-text">{u.name}</td>
                  <td className="px-4 py-3 text-text-muted">{u.email ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted">{u.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted">{u.location}</td>
                  <td className="px-4 py-3 text-text-muted">{u.registeredAt ? formatDate(u.registeredAt, locale) : "—"}</td>
                  <td className="px-4 py-3"><Badge tone={status === "ACTIVE" ? "success" : "muted"}>{t.admin.users.status[status]}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setDetail(u)}><Eye size={14} aria-hidden="true" />{t.admin.common.view}</Button>
                      {status === "ACTIVE" ? (
                        <Button variant="secondary" size="sm" onClick={() => setConfirm({ user: u, next: "SUSPENDED" })}>{t.admin.common.suspend}</Button>
                      ) : (
                        <Button size="sm" onClick={() => setConfirm({ user: u, next: "ACTIVE" })}>{t.admin.common.activate}</Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-text-muted">{t.admin.common.noResults}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setDetail(null)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl" role="dialog" aria-modal="true" aria-label={t.admin.users.detailsTitle}>
            <h2 className="font-display text-xl font-semibold text-text">{t.admin.users.detailsTitle}</h2>
            <div className="mt-4 flex items-center gap-3">
              <img src={detail.avatar} alt="" className="h-14 w-14 rounded-full object-cover" />
              <div>
                <p className="font-medium text-text">{detail.name}</p>
                <p className="text-sm text-text-muted">{detail.email ?? "—"}</p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-text-muted">{t.admin.users.columns.phone}</dt><dd className="text-text">{detail.phone ?? "—"}</dd></div>
              <div><dt className="text-text-muted">{t.admin.users.columns.location}</dt><dd className="text-text">{detail.location}</dd></div>
              <div><dt className="text-text-muted">{t.admin.users.columns.registrationDate}</dt><dd className="text-text">{detail.registeredAt ? formatDate(detail.registeredAt, locale) : "—"}</dd></div>
              <div><dt className="text-text-muted">{t.admin.users.columns.status}</dt><dd><Badge tone={(detail.status ?? "ACTIVE") === "ACTIVE" ? "success" : "muted"}>{t.admin.users.status[detail.status ?? "ACTIVE"]}</Badge></dd></div>
            </dl>
            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.admin.common.close}</Button></div>
          </div>
        </div>
      )}

      {confirm && (
        <DashboardConfirmDialog
          title={confirm.next === "SUSPENDED" ? t.admin.users.confirmSuspendTitle : t.admin.users.confirmActivateTitle}
          body={confirm.next === "SUSPENDED" ? t.admin.users.confirmSuspendBody : t.admin.users.confirmActivateBody}
          confirmLabel={confirm.next === "SUSPENDED" ? t.admin.common.suspend : t.admin.common.activate}
          cancelLabel={t.admin.common.cancel}
          tone={confirm.next === "SUSPENDED" ? "danger" : "primary"}
          onConfirm={applyStatus}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
