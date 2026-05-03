"use client";

import { useMemo, useState } from "react";
import type { ProviderFormCopy } from "@/lib/providerPortalCopy";
import type { RecordType, Severity } from "@/types";

export function ProviderAddRecord({
  token,
  copy,
  onSaved,
  layout = "collapse",
  dir = "ltr",
}: {
  token: string;
  copy: ProviderFormCopy;
  onSaved?: () => void | Promise<void>;
  layout?: "collapse" | "page";
  dir?: "ltr" | "rtl";
}) {
  const [open, setOpen] = useState(layout === "page");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [type, setType] = useState<RecordType>("visit");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    dosage: "",
    frequency: "",
    vaccineName: "",
    vaccineDate: "",
    batchNumber: "",
    boosterDue: "",
    dateRecorded: new Date().toISOString().split("T")[0],
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const showSeverity = type === "allergy" || type === "symptom";

  const canSubmit = useMemo(() => {
    return !!(form.title.trim() && form.description.trim() && form.dateRecorded);
  }, [form]);

  const recordTypeOptions: RecordType[] = [
    "allergy",
    "medication",
    "condition",
    "symptom",
    "vaccination",
    "visit",
  ];

  const severityOptions: Severity[] = ["mild", "moderate", "severe", "life-threatening"];

  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/view/${token}/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          title: form.title.trim(),
          description: form.description.trim(),
          dateRecorded: form.dateRecorded,
          severity: showSeverity ? severity || undefined : undefined,
          dosage: type === "medication" ? form.dosage || undefined : undefined,
          frequency: type === "medication" ? form.frequency || undefined : undefined,
          vaccineName: type === "vaccination" ? form.vaccineName || undefined : undefined,
          vaccineDate: type === "vaccination" && form.vaccineDate ? form.vaccineDate : undefined,
          batchNumber: type === "vaccination" ? form.batchNumber || undefined : undefined,
          boosterDue: type === "vaccination" && form.boosterDue ? form.boosterDue : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data?.error === "string" ? data.error : "Could not save");
      if (layout === "collapse") setOpen(false);
      setForm((f) => ({
        ...f,
        title: "",
        description: "",
        dosage: "",
        frequency: "",
        vaccineName: "",
        vaccineDate: "",
        batchNumber: "",
        boosterDue: "",
      }));
      await onSaved?.();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  const field =
    "w-full rounded-xl bg-white border border-slate-200 text-slate-900 text-sm px-3 py-2.5 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-500 transition-shadow";

  const shell =
    layout === "page"
      ? "rounded-2xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-900/5 overflow-hidden"
      : "bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden";

  return (
    <section className={shell} dir={dir}>
      {layout === "collapse" ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
        >
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{copy.sectionTitle}</p>
            <p className="text-sm font-medium text-slate-900 mt-0.5">{copy.summaryLine}</p>
            <p className="text-xs text-slate-500 mt-1">{copy.detailLine}</p>
          </div>
          <svg
            className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
      ) : (
        <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-teal-600/10 to-slate-50">
          <p className="text-xs font-semibold text-teal-800 uppercase tracking-wide">{copy.sectionTitle}</p>
          <p className="text-base font-semibold text-slate-900 mt-1">{copy.summaryLine}</p>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{copy.detailLine}</p>
        </div>
      )}

      {(layout === "page" || open) && (
        <div
          className={
            layout === "page"
              ? "px-4 sm:px-5 pb-5 pt-5 space-y-3"
              : "border-t border-slate-100 px-4 sm:px-5 pb-5 pt-4 space-y-3"
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">{copy.typeLabel} *</label>
              <select value={type} onChange={(e) => setType(e.target.value as RecordType)} className={field}>
                {recordTypeOptions.map((rt) => (
                  <option key={rt} value={rt}>
                    {copy.recordTypes[rt]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">{copy.titleLabel} *</label>
              <input value={form.title} onChange={(e) => set("title", e.target.value)} className={field} placeholder={copy.titlePlaceholder} />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">{copy.descriptionLabel} *</label>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={4}
                className={`${field} resize-y min-h-[88px]`}
                placeholder={copy.descriptionPlaceholder}
              />
            </div>
          </div>

          {showSeverity && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">{copy.severityLabel}</label>
              <select value={severity} onChange={(e) => setSeverity(e.target.value as Severity | "")} className={field}>
                <option value="">{copy.severityUnset}</option>
                {severityOptions.map((s) => (
                  <option key={s} value={s}>
                    {copy.severities[s]}
                  </option>
                ))}
              </select>
            </div>
          )}

          {type === "medication" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">{copy.dosageLabel}</label>
                <input value={form.dosage} onChange={(e) => set("dosage", e.target.value)} className={field} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">{copy.frequencyLabel}</label>
                <input value={form.frequency} onChange={(e) => set("frequency", e.target.value)} className={field} />
              </div>
            </div>
          )}

          {type === "vaccination" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-slate-600">{copy.vaccineNameLabel}</label>
                <input value={form.vaccineName} onChange={(e) => set("vaccineName", e.target.value)} className={field} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">{copy.dateGivenLabel}</label>
                <input type="date" value={form.vaccineDate} onChange={(e) => set("vaccineDate", e.target.value)} className={field} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">{copy.batchLabel}</label>
                <input value={form.batchNumber} onChange={(e) => set("batchNumber", e.target.value)} className={field} />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-medium text-slate-600">{copy.boosterLabel}</label>
                <input type="date" value={form.boosterDue} onChange={(e) => set("boosterDue", e.target.value)} className={field} />
              </div>
            </div>
          )}

          <div className="space-y-1 max-w-[240px]">
            <label className="text-xs font-medium text-slate-600">{copy.dateEntryLabel} *</label>
            <input type="date" value={form.dateRecorded} onChange={(e) => set("dateRecorded", e.target.value)} className={field} />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</p>
          )}

          <button
            type="button"
            disabled={!canSubmit || loading}
            onClick={() => void submit()}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-md shadow-teal-900/15"
          >
            {loading ? copy.savingButton : copy.saveButton}
          </button>
        </div>
      )}
    </section>
  );
}