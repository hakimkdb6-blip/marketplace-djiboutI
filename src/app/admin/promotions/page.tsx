"use client";

import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Power, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDJF, formatDate } from "@/lib/format";
import { coupons as initialCoupons } from "@/data/mock/coupons";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import type { Coupon, DiscountType } from "@/types";

type FormState = { code: string; discountType: DiscountType; discountValue: string; minPurchaseDJF: string; maxDiscountDJF: string; startDate: string; endDate: string; usageLimit: string; active: boolean; };
const emptyForm: FormState = { code: "", discountType: "PERCENTAGE", discountValue: "", minPurchaseDJF: "0", maxDiscountDJF: "", startDate: "2026-01-01", endDate: "2027-12-31", usageLimit: "100", active: true };
const copy = {
  fr: { title: "Promotions", subtitle: "Gerez les codes promo (donnees mock).", add: "Creer un coupon", code: "Code", type: "Type", value: "Valeur", min: "Achat min.", max: "Reduction max.", period: "Periode", usage: "Utilisation", status: "Statut", actions: "Actions", active: "Actif", inactive: "Inactif", pct: "Pourcentage", fixed: "Montant fixe", edit: "Modifier", del: "Supprimer", activate: "Activer", deactivate: "Desactiver", save: "Enregistrer", cancel: "Annuler", confirmDelete: "Supprimer ce coupon ?", confirmDeleteBody: "Cette action retirera le coupon de la liste mock.", formTitleNew: "Nouveau coupon", formTitleEdit: "Modifier le coupon", errCode: "Code requis (unique).", errValue: "Valeur invalide.", errMin: "Achat minimum invalide.", errMax: "Reduction max. invalide.", errDates: "Dates invalides.", errLimit: "Limite d'utilisation invalide.", stats: "Statistiques", used: "utilises" },
  en: { title: "Promotions", subtitle: "Manage promo codes (mock data).", add: "Create coupon", code: "Code", type: "Type", value: "Value", min: "Min. purchase", max: "Max. discount", period: "Period", usage: "Usage", status: "Status", actions: "Actions", active: "Active", inactive: "Inactive", pct: "Percentage", fixed: "Fixed amount", edit: "Edit", del: "Delete", activate: "Activate", deactivate: "Deactivate", save: "Save", cancel: "Cancel", confirmDelete: "Delete this coupon?", confirmDeleteBody: "This will remove the coupon from the mock list.", formTitleNew: "New coupon", formTitleEdit: "Edit coupon", errCode: "Code required (unique).", errValue: "Invalid value.", errMin: "Invalid minimum purchase.", errMax: "Invalid max discount.", errDates: "Invalid dates.", errLimit: "Invalid usage limit.", stats: "Stats", used: "used" },
  ar: { title: "العروض", subtitle: "إدارة رموز الخصم (بيانات تجريبية).", add: "إنشاء قسيمة", code: "الرمز", type: "النوع", value: "القيمة", min: "الحد الأدنى للشراء", max: "الحد الأقصى للخصم", period: "الفترة", usage: "الاستخدام", status: "الحالة", actions: "إجراءات", active: "نشط", inactive: "غير نشط", pct: "نسبة مئوية", fixed: "مبلغ ثابت", edit: "تعديل", del: "حذف", activate: "تفعيل", deactivate: "تعطيل", save: "حفظ", cancel: "إلغاء", confirmDelete: "حذف هذه القسيمة؟", confirmDeleteBody: "سيؤدي هذا إلى إزالة القسيمة من القائمة التجريبية.", formTitleNew: "قسيمة جديدة", formTitleEdit: "تعديل القسيمة", errCode: "رمز مطلوب (وفريد).", errValue: "قيمة غير صالحة.", errMin: "حد أدنى غير صالح.", errMax: "حد أقصى للخصم غير صالح.", errDates: "تواريخ غير صالحة.", errLimit: "حد استخدام غير صالح.", stats: "إحصاءات", used: "مستخدم" },
  so: { title: "Xayeysiin", subtitle: "Maamul koodhadhka qiimo dhimista (xog tijaabo).", add: "Samee kuuboon", code: "Koodh", type: "Nooc", value: "Qiime", min: "Iibsiga ugu yar", max: "Dhimista ugu badan", period: "Muddada", usage: "Isticmaal", status: "Xaalad", actions: "Ficillo", active: "Shaqaynaya", inactive: "Aan shaqayn", pct: "Boqolkiiba", fixed: "Lacag go'an", edit: "Wax ka beddel", del: "Tirtir", activate: "Shaqaysii", deactivate: "Jooji", save: "Kaydi", cancel: "Jooji", confirmDelete: "Tirtir kuuboonkan?", confirmDeleteBody: "Tani waxay ka saari doontaa kuuboonka liiska tijaabada.", formTitleNew: "Kuuboon cusub", formTitleEdit: "Wax ka beddel kuuboonka", errCode: "Koodh ayaa loo baahan yahay (gaar ah).", errValue: "Qiime aan sax ahayn.", errMin: "Iibsiga ugu yar ma saxna.", errMax: "Dhimista ugu badan ma saxna.", errDates: "Taariikho aan sax ahayn.", errLimit: "Xadka isticmaalka ma saxna.", stats: "Tirakoob", used: "la isticmaalay" },
} as const;
function toDateInput(iso: string): string { return iso.slice(0, 10); }

export default function AdminPromotionsPage() {
  const { locale } = useI18n();
  const t = copy[locale] ?? copy.en;
  const [items, setItems] = useState<Coupon[]>(initialCoupons);
  const [editingId, setEditingId] = useState<string | null | "new">(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const stats = useMemo(() => ({ active: items.filter((c) => c.active).length, totalUses: items.reduce((sum, c) => sum + c.usedCount, 0) }), [items]);
  function openNew() { setEditingId("new"); setForm(emptyForm); setError(null); }
  function openEdit(c: Coupon) { setEditingId(c.id); setForm({ code: c.code, discountType: c.discountType, discountValue: String(c.discountValue), minPurchaseDJF: String(c.minPurchaseDJF), maxDiscountDJF: c.maxDiscountDJF ? String(c.maxDiscountDJF) : "", startDate: toDateInput(c.startDate), endDate: toDateInput(c.endDate), usageLimit: String(c.usageLimit), active: c.active }); setError(null); }
  function closeForm() { setEditingId(null); setError(null); }
  function save() {
    const code = form.code.trim().toUpperCase();
    const discountValue = Math.round(Number(form.discountValue));
    const minPurchaseDJF = Math.round(Number(form.minPurchaseDJF));
    const maxDiscountDJF = form.maxDiscountDJF.trim() ? Math.round(Number(form.maxDiscountDJF)) : undefined;
    const usageLimit = Math.round(Number(form.usageLimit));
    const start = new Date(form.startDate); const end = new Date(form.endDate); end.setHours(23, 59, 59, 999);
    const duplicate = items.some((c) => c.code.toUpperCase() === code && c.id !== editingId);
    if (!code || duplicate) return setError(t.errCode);
    if (!Number.isFinite(discountValue) || discountValue <= 0) return setError(t.errValue);
    if (form.discountType === "PERCENTAGE" && discountValue > 100) return setError(t.errValue);
    if (!Number.isFinite(minPurchaseDJF) || minPurchaseDJF < 0) return setError(t.errMin);
    if (form.discountType === "PERCENTAGE" && maxDiscountDJF !== undefined && (!Number.isFinite(maxDiscountDJF) || maxDiscountDJF <= 0)) return setError(t.errMax);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start.getTime() > end.getTime()) return setError(t.errDates);
    if (!Number.isFinite(usageLimit) || usageLimit < 0) return setError(t.errLimit);
    if (editingId === "new") {
      setItems((prev) => [{ id: "cpn-" + Date.now(), code, discountType: form.discountType, discountValue, minPurchaseDJF, maxDiscountDJF: form.discountType === "PERCENTAGE" ? maxDiscountDJF : undefined, startDate: start.toISOString(), endDate: end.toISOString(), usageLimit, usedCount: 0, active: form.active }, ...prev]);
    } else {
      setItems((prev) => prev.map((c) => c.id === editingId ? { ...c, code, discountType: form.discountType, discountValue, minPurchaseDJF, maxDiscountDJF: form.discountType === "PERCENTAGE" ? maxDiscountDJF : undefined, startDate: start.toISOString(), endDate: end.toISOString(), usageLimit, active: form.active } : c));
    }
    closeForm();
  }
  function toggle(id: string) { setItems((prev) => prev.map((c) => c.id === id ? { ...c, active: !c.active } : c)); }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="font-display text-2xl font-semibold text-text">{t.title}</h1><p className="mt-1 text-sm text-text-muted">{t.subtitle}</p></div>
        <Button size="sm" onClick={openNew}><Plus size={16} aria-hidden="true" />{t.add}</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card-base p-4"><p className="text-xs text-text-muted">{t.stats}</p><p className="mt-1 text-lg font-semibold text-text">{items.length}</p></div>
        <div className="card-base p-4"><p className="text-xs text-text-muted">{t.active}</p><p className="mt-1 text-lg font-semibold text-text">{stats.active}</p></div>
        <div className="card-base p-4"><p className="text-xs text-text-muted">{t.used}</p><p className="mt-1 text-lg font-semibold text-text">{stats.totalUses}</p></div>
      </div>
      {editingId !== null && (
        <div className="card-base p-5">
          <div className="flex items-center justify-between gap-3"><h2 className="font-display text-lg font-semibold text-text">{editingId === "new" ? t.formTitleNew : t.formTitleEdit}</h2><button type="button" onClick={closeForm} className="rounded-lg p-2 text-text-muted hover:bg-surface-alt" aria-label={t.cancel}><X size={16} /></button></div>
          {error && <p className="mt-3 rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm"><span className="font-medium text-text">{t.code}</span><input value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3" /></label>
            <label className="text-sm"><span className="font-medium text-text">{t.type}</span><select value={form.discountType} onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value as DiscountType }))} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3"><option value="PERCENTAGE">{t.pct}</option><option value="FIXED">{t.fixed}</option></select></label>
            <label className="text-sm"><span className="font-medium text-text">{t.value}</span><input type="number" min="1" value={form.discountValue} onChange={(e) => setForm((p) => ({ ...p, discountValue: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3" /></label>
            <label className="text-sm"><span className="font-medium text-text">{t.min}</span><input type="number" min="0" value={form.minPurchaseDJF} onChange={(e) => setForm((p) => ({ ...p, minPurchaseDJF: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3" /></label>
            <label className="text-sm"><span className="font-medium text-text">{t.max}</span><input type="number" min="0" value={form.maxDiscountDJF} onChange={(e) => setForm((p) => ({ ...p, maxDiscountDJF: e.target.value }))} disabled={form.discountType !== "PERCENTAGE"} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3 disabled:opacity-50" /></label>
            <label className="text-sm"><span className="font-medium text-text">{t.usage}</span><input type="number" min="0" value={form.usageLimit} onChange={(e) => setForm((p) => ({ ...p, usageLimit: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3" /></label>
            <label className="text-sm"><span className="font-medium text-text">Start</span><input type="date" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3" /></label>
            <label className="text-sm"><span className="font-medium text-text">End</span><input type="date" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3" /></label>
            <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-text"><input type="checkbox" checked={form.active} onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))} className="accent-primary" />{t.active}</label>
          </div>
          <div className="mt-4 flex gap-2"><Button size="sm" onClick={save}>{t.save}</Button><Button size="sm" variant="secondary" onClick={closeForm}>{t.cancel}</Button></div>
        </div>
      )}
      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead><tr className="border-b border-border text-left text-text-muted"><th className="px-4 py-3 font-medium">{t.code}</th><th className="px-4 py-3 font-medium">{t.type}</th><th className="px-4 py-3 font-medium">{t.value}</th><th className="px-4 py-3 font-medium">{t.min}</th><th className="px-4 py-3 font-medium">{t.max}</th><th className="px-4 py-3 font-medium">{t.period}</th><th className="px-4 py-3 font-medium">{t.usage}</th><th className="px-4 py-3 font-medium">{t.status}</th><th className="px-4 py-3 font-medium">{t.actions}</th></tr></thead>
          <tbody>{items.map((c) => (
            <tr key={c.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-medium text-text">{c.code}</td>
              <td className="px-4 py-3 text-text-muted">{c.discountType === "PERCENTAGE" ? t.pct : t.fixed}</td>
              <td className="px-4 py-3 text-text">{c.discountType === "PERCENTAGE" ? c.discountValue + "%" : formatDJF(c.discountValue)}</td>
              <td className="px-4 py-3 text-text-muted">{formatDJF(c.minPurchaseDJF)}</td>
              <td className="px-4 py-3 text-text-muted">{c.maxDiscountDJF ? formatDJF(c.maxDiscountDJF) : "-"}</td>
              <td className="px-4 py-3 text-text-muted">{formatDate(c.startDate, locale)} - {formatDate(c.endDate, locale)}</td>
              <td className="px-4 py-3 text-text-muted">{c.usedCount}/{c.usageLimit}</td>
              <td className="px-4 py-3"><Badge tone={c.active ? "success" : "muted"}>{c.active ? t.active : t.inactive}</Badge></td>
              <td className="px-4 py-3"><div className="flex items-center gap-1">
                <button type="button" onClick={() => openEdit(c)} className="rounded-lg p-2 text-text-muted hover:bg-surface-alt hover:text-text" aria-label={t.edit}><Pencil size={15} /></button>
                <button type="button" onClick={() => toggle(c.id)} className="rounded-lg p-2 text-text-muted hover:bg-surface-alt hover:text-text" aria-label={c.active ? t.deactivate : t.activate}><Power size={15} /></button>
                <button type="button" onClick={() => setDeleteId(c.id)} className="rounded-lg p-2 text-danger hover:bg-danger/10" aria-label={t.del}><Trash2 size={15} /></button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {deleteId && <DashboardConfirmDialog title={t.confirmDelete} body={t.confirmDeleteBody} confirmLabel={t.del} cancelLabel={t.cancel} tone="danger" onConfirm={() => { setItems((prev) => prev.filter((c) => c.id !== deleteId)); setDeleteId(null); }} onCancel={() => setDeleteId(null)} />}
    </div>
  );
}
