"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RedirectIfProvider } from "@/components/auth/RedirectIfProvider";
import type { RecordType, Severity } from "@/types";

const RECORD_TYPES: { value: RecordType; label: string; desc: string; iconColor: string }[] = [
  { value: "symptom", label: "Symptoms", desc: "What you feel now or recently", iconColor: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
  { value: "allergy", label: "Allergy", desc: "Drug, food, or environmental", iconColor: "text-rose-400 bg-rose-500/10 border-rose-500/20" },
  { value: "medication", label: "Medication", desc: "Medicines you remember taking", iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { value: "condition", label: "Past condition", desc: "Diagnoses and ongoing issues you recall", iconColor: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { value: "vaccination", label: "Vaccination", desc: "Vaccines and immunisations", iconColor: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  { value: "visit", label: "Doctor Visit", desc: "Consultations and check-ups", iconColor: "text-slate-400 bg-slate-500/10 border-slate-500/20" },
];

const SEVERITIES: { value: Severity; label: string; activeClass: string }[] = [
  { value: "mild", label: "Mild", activeClass: "bg-emerald-500 border-emerald-500 text-white" },
  { value: "moderate", label: "Moderate", activeClass: "bg-amber-500 border-amber-500 text-white" },
  { value: "severe", label: "Severe", activeClass: "bg-orange-500 border-orange-500 text-white" },
  { value: "life-threatening", label: "Life-threatening", activeClass: "bg-red-600 border-red-600 text-white" },
];

export default function AddRecordPage() {
  const router = useRouter();
  const [type, setType] = useState<RecordType | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    severity: "" as Severity | "",
    dosage: "",
    frequency: "",
    vaccineName: "",
    vaccineDate: "",
    batchNumber: "",
    boosterDue: "",
    recordedBy: "",
    dateRecorded: new Date().toISOString().split("T")[0],
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...form }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save record");
      router.push("/records");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save record");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 placeholder:text-slate-600 rounded-xl px-3 text-sm focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-colors";

  return (
    <main className="min-h-screen pb-10 md:pb-0 md:pl-60 bg-slate-950">
      <RedirectIfProvider />

      {/* Page header */}
      <div className="bg-slate-950 border-b border-slate-800 px-5 sm:px-7 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          {type ? (
            <button onClick={() => setType("")} className="text-slate-500 hover:text-slate-300 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </button>
          ) : (
            <Link href="/records" className="text-slate-500 hover:text-slate-300 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </Link>
          )}
          <h1 className="text-lg font-semibold text-slate-50 tracking-tight">
            {type ? RECORD_TYPES.find((r) => r.value === type)?.label : "Add record"}
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-5 sm:px-7 py-6">

        {/* Type selection grid */}
        {!type && (
          <div className="space-y-3">
            <p className="text-sm text-slate-400 font-medium">What type of record?</p>
            <div className="grid grid-cols-2 gap-3">
              {RECORD_TYPES.map((rt) => (
                <button
                  key={rt.value}
                  onClick={() => setType(rt.value)}
                  className="bg-gray-900 border border-slate-800 hover:border-rose-500/50 hover:bg-gray-800 rounded-2xl p-6 text-left transition-all duration-200"
                >
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${rt.iconColor}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                  </div>
                  <p className="font-semibold text-slate-50 text-sm">{rt.label}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{rt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form fields */}
        {type && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-500/30 bg-amber-950/40 px-4 py-3">
              <p className="text-amber-200 text-sm font-medium">Self-reported</p>
              <p className="text-amber-200/80 text-xs mt-1 leading-relaxed">
                This entry is stored as unverified information from you. Clinicians you share your passport with will see it labelled accordingly.
              </p>
            </div>

            <div className="bg-gray-900 border border-slate-800 rounded-2xl shadow-lg shadow-black/30 p-5 space-y-4">

              <div className="space-y-1.5">
                <label className="block text-slate-300 text-sm font-medium">
                  {type === "allergy"
                    ? "Allergen name"
                    : type === "medication"
                      ? "Medication name"
                      : type === "symptom"
                        ? "Symptom or chief complaint"
                        : "Name / Title"} *
                </label>
                <input
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder={
                    type === "allergy" ? "e.g. Penicillin" :
                    type === "medication" ? "e.g. Metformin 500mg" :
                    type === "vaccination" ? "e.g. COVID-19 Pfizer" :
                    type === "symptom" ? "e.g. Shortness of breath" :
                    "Enter name"
                  }
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-300 text-sm font-medium">Description *</label>
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder={
                    type === "allergy" ? "Describe the reaction — symptoms, severity, onset" :
                    type === "medication" ? "What you took it for, how long, side effects you noticed" :
                    type === "symptom" ? "When it started, what makes it better or worse" :
                    "Additional details"
                  }
                  className="w-full bg-slate-950 border border-slate-700 text-slate-50 placeholder:text-slate-600 rounded-xl px-3 py-3 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-colors"
                />
              </div>

              {(type === "allergy" || type === "symptom") && (
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">Severity</label>
                  <div className="grid grid-cols-2 gap-2">
                    {SEVERITIES.map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => set("severity", s.value)}
                        className={`h-10 rounded-xl text-sm font-medium border-2 transition-colors ${
                          form.severity === s.value
                            ? s.activeClass
                            : "border-slate-700 text-slate-400 hover:border-slate-500"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {type === "medication" && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 text-sm font-medium">Dosage</label>
                    <input value={form.dosage} onChange={(e) => set("dosage", e.target.value)}
                      placeholder="e.g. 500mg" className={inputClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 text-sm font-medium">Frequency</label>
                    <input value={form.frequency} onChange={(e) => set("frequency", e.target.value)}
                      placeholder="e.g. Twice daily" className={inputClass} />
                  </div>
                </div>
              )}

              {type === "vaccination" && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-slate-300 text-sm font-medium">Vaccine name</label>
                    <input value={form.vaccineName} onChange={(e) => set("vaccineName", e.target.value)}
                      placeholder="e.g. Pfizer-BioNTech BNT162b2" className={inputClass} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-slate-300 text-sm font-medium">Batch number</label>
                      <input value={form.batchNumber} onChange={(e) => set("batchNumber", e.target.value)}
                        placeholder="Lot #" className={inputClass} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-slate-300 text-sm font-medium">Booster due</label>
                      <input type="date" value={form.boosterDue} onChange={(e) => set("boosterDue", e.target.value)}
                        className={inputClass} />
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">Date *</label>
                  <input type="date" value={form.dateRecorded} onChange={(e) => set("dateRecorded", e.target.value)}
                    className={inputClass} />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">Healthcare provider</label>
                  <input value={form.recordedBy} onChange={(e) => set("recordedBy", e.target.value)}
                    placeholder="Optional" className={inputClass} />
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 bg-red-950 border border-red-800 rounded-xl px-4 py-3">
                <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading || !form.title || !form.description || !form.dateRecorded}
              className="w-full h-11 bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {loading ? "Saving…" : "Save Record"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
