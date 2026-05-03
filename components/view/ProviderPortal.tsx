"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EmergencyCard } from "@/components/emergency/EmergencyCard";
import { MedicationContinuityAssistant } from "@/components/medication/MedicationContinuityAssistant";
import { SourceBadge } from "@/components/records/SourceBadge";
import { ProviderAddRecord } from "@/components/view/ProviderAddRecord";
import { DoctorAuthGuard } from "@/components/view/auth/DoctorAuthGuard";
import { getProviderFormStrings, getProviderPortalStrings } from "@/lib/providerPortalCopy";
import { formatDate, getRecordTypeLabel, getSeverityColor } from "@/lib/utils";
import type { Language } from "@/types";
import { LANGUAGES } from "@/types";

const TYPE_ORDER = ["allergy", "medication", "condition", "symptom", "vaccination", "visit"] as const;

const TYPE_COLORS: Record<string, string> = {
  allergy: "text-red-700 bg-red-50 border-red-100",
  medication: "text-teal-800 bg-teal-50 border-teal-100",
  condition: "text-amber-800 bg-amber-50 border-amber-100",
  symptom: "text-orange-800 bg-orange-50 border-orange-100",
  vaccination: "text-blue-800 bg-blue-50 border-blue-100",
  visit: "text-slate-700 bg-slate-100 border-slate-200",
};

export type ProviderViewRecordJson = {
  id: string;
  type: string;
  title: string;
  description: string;
  severity?: string | null;
  dosage?: string | null;
  frequency?: string | null;
  vaccineName?: string | null;
  vaccineDate?: string | null;
  batchNumber?: string | null;
  boosterDue?: string | null;
  dateRecorded: string;
  recordedBy?: string | null;
  source: string;
  confidence: string;
  provider?: { name: string } | null;
  organization?: { name: string; isVerified: boolean } | null;
  verifiedByProvider?: { name: string; organization: { name: string } } | null;
};

type Panel = "history" | "add";

export function ProviderPortal({
  token,
  initialDisplayLang,
  patient,
  initialRecords,
  initialEmergencyLabels,
  shareMeta,
  hasConsent: initialHasConsent,
  sessionRole,
}: {
  token: string;
  initialDisplayLang: Language;
  patient: { name: string; dateOfBirth: string; nationality: string; bloodType: string };
  initialRecords: ProviderViewRecordJson[];
  initialEmergencyLabels: {
    doNotGive: string;
    criticalAllergy: string;
    bloodType: string;
    currentMedications: string;
  };
  shareMeta: { viewsLeft: number; expiresAt: string };
  hasConsent: boolean;
  sessionRole: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [panel, setPanel] = useState<Panel>("history");
  const [displayLang, setDisplayLang] = useState<Language>(initialDisplayLang);
  const [entryLang, setEntryLang] = useState<Language>(initialDisplayLang);
  const [records, setRecords] = useState(initialRecords);
  const [emergencyLabels, setEmergencyLabels] = useState(initialEmergencyLabels);
  const [hasConsent, setHasConsent] = useState(initialHasConsent);
  const languageEffectReady = useRef(false);

  useEffect(() => {
    setRecords(initialRecords);
    setEmergencyLabels(initialEmergencyLabels);
    setDisplayLang(initialDisplayLang);
    setHasConsent(initialHasConsent);
  }, [initialRecords, initialEmergencyLabels, initialDisplayLang, initialHasConsent]);

  const portalStrings = useMemo(() => getProviderPortalStrings(displayLang), [displayLang]);
  const formStrings = useMemo(() => getProviderFormStrings(entryLang), [entryLang]);

  const fetchBundleForLang = useCallback(
    async (lang: Language) => {
      const enc = encodeURIComponent(token);
      const res = await fetch(`/api/view/${enc}/records?lang=${lang}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.records)) setRecords(data.records);
      if (data.emergencyLabels) setEmergencyLabels(data.emergencyLabels);
    },
    [token]
  );

  const reloadRecords = useCallback(async () => {
    await fetchBundleForLang(displayLang);
  }, [displayLang, fetchBundleForLang]);

  useEffect(() => {
    if (!languageEffectReady.current) {
      languageEffectReady.current = true;
      return;
    }
    void fetchBundleForLang(displayLang);
  }, [displayLang, fetchBundleForLang]);

  const setDisplayLangAndUrl = useCallback(
    (lang: Language) => {
      setDisplayLang(lang);
      const next = new URLSearchParams(searchParams?.toString() ?? "");
      next.set("lang", lang);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const byType = useMemo(() => {
    const map: Record<string, ProviderViewRecordJson[]> = {};
    for (const r of records) {
      if (!map[r.type]) map[r.type] = [];
      map[r.type].push(r);
    }
    return map;
  }, [records]);

  const criticalAllergies = useMemo(
    () =>
      (byType["allergy"] ?? []).filter((a) => a.severity === "life-threatening" || a.severity === "severe"),
    [byType]
  );

  const criticalMedications = useMemo(
    () =>
      (byType["medication"] ?? []).map((m) => ({
        title: m.title,
        description: m.description ?? undefined,
        dosage: m.dosage ?? undefined,
        frequency: m.frequency ?? undefined,
      })),
    [byType]
  );

  const viewWord =
    shareMeta.viewsLeft === 1 ? portalStrings.viewSingular : portalStrings.viewsLeft;

  const pageDir = displayLang === "ar" ? "rtl" : "ltr";

  if (!hasConsent || !sessionRole) {
    return (
      <DoctorAuthGuard
        token={token}
        sessionRole={sessionRole}
        hasConsent={hasConsent}
        onAuthenticated={() => {
          setHasConsent(true);
          reloadRecords();
        }}
      />
    );
  }

  return (
    <div
      dir={pageDir}
      lang={displayLang}
      className="min-h-screen bg-gradient-to-b from-slate-100 via-white to-slate-50 text-slate-900"
    >
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/85">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
          <p className="text-teal-800 text-[10px] font-bold uppercase tracking-[0.28em]">
            {portalStrings.providerHeader}
          </p>
          <div className="mt-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight break-words">
                {patient.name}
              </h1>
              <p className="text-slate-600 text-sm mt-1">
                {patient.nationality} · DOB {formatDate(patient.dateOfBirth)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200/80 px-3 py-1.5 text-xs font-medium text-slate-700">
                <svg className="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {shareMeta.viewsLeft} {viewWord}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-100 px-3 py-1.5 text-xs font-medium text-amber-900">
                <svg className="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {portalStrings.expirePrefix} {formatDate(shareMeta.expiresAt)}
              </span>
            </div>
          </div>

          <nav className="mt-6 grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80">
            <button
              type="button"
              onClick={() => setPanel("history")}
              className={`rounded-xl px-3 py-3 text-left transition-all ${
                panel === "history"
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/90"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <p className="text-sm font-semibold">{portalStrings.tabHistory}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{portalStrings.tabHistorySub}</p>
            </button>
            <button
              type="button"
              onClick={() => setPanel("add")}
              className={`rounded-xl px-3 py-3 text-left transition-all ${
                panel === "add"
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/90"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <p className="text-sm font-semibold">{portalStrings.tabAdd}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{portalStrings.tabAddSub}</p>
            </button>
          </nav>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-end gap-3 sm:justify-between border-t border-slate-100 pt-4">
            <div className="space-y-1 flex-1 min-w-[160px] max-w-xs">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                {portalStrings.displayLanguage}
              </label>
              <select
                value={displayLang}
                onChange={(e) => setDisplayLangAndUrl(e.target.value as Language)}
                className="w-full rounded-xl border border-slate-200 bg-white text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeLabel} ({l.label})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 leading-snug">{portalStrings.displayLanguageHint}</p>
            </div>
            {panel === "add" && (
              <div className="space-y-1 flex-1 min-w-[160px] max-w-xs">
                <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                  {portalStrings.entryLanguage}
                </label>
                <select
                  value={entryLang}
                  onChange={(e) => setEntryLang(e.target.value as Language)}
                  className="w-full rounded-xl border border-slate-200 bg-white text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeLabel}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 leading-snug">{portalStrings.entryLanguageHint}</p>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
        {panel === "history" && (
          <>
            <EmergencyCard
              variant="web"
              patient={{ ...patient, dateOfBirth: patient.dateOfBirth }}
              criticalAllergies={criticalAllergies}
              criticalMedications={criticalMedications}
              emergencyLabels={emergencyLabels}
              idleAllergyNote={portalStrings.emergencyNoAllergies}
              idleMedicationNote={portalStrings.emergencyNoMedications}
              showDownload={false}
            />

            {TYPE_ORDER.map((type) => {
              const typeRecords = byType[type];
              if (!typeRecords || typeRecords.length === 0) return null;
              return (
                <section key={type}>
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${TYPE_COLORS[type]}`}>
                      {typeRecords.length}
                    </span>
                    <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                      {getRecordTypeLabel(type)}
                      {portalStrings.recordSectionSuffix}
                    </h2>
                  </div>
                  <div className="space-y-2">
                    {typeRecords.map((r) => (
                      <article
                        key={r.id}
                        className="rounded-2xl border border-slate-200/90 bg-white px-4 py-4 shadow-sm ring-1 ring-slate-900/[0.02] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900 text-[15px]">{r.title}</span>
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            <SourceBadge
                              source={r.source}
                              confidence={r.confidence}
                              provider={r.provider}
                              organization={r.organization}
                              verifiedByProvider={r.verifiedByProvider}
                              className="!text-[9px]"
                            />
                            {r.severity && (
                              <span
                                className={`text-xs font-medium px-2 py-0.5 rounded-md border shrink-0 ${getSeverityColor(r.severity)}`}
                              >
                                {r.severity}
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{r.description}</p>
                        {(r.dosage || r.frequency) && (
                          <p className="text-sm font-medium text-slate-800">
                            {r.dosage ?? ""}
                            {r.frequency ? ` · ${r.frequency}` : ""}
                          </p>
                        )}
                        {r.batchNumber && (
                          <p className="text-xs text-slate-500 font-mono">
                            {portalStrings.batchPrefix}: {r.batchNumber}
                          </p>
                        )}
                        {r.boosterDue && (
                          <p className="text-xs text-slate-500">
                            {portalStrings.boosterDue}: {formatDate(r.boosterDue)}
                          </p>
                        )}
                        <p className="text-xs text-slate-400">
                          {formatDate(r.dateRecorded)}
                          {r.recordedBy ? ` · ${r.recordedBy}` : ""}
                        </p>
                        {type === "medication" && (
                          <MedicationContinuityAssistant
                            medicationName={r.title}
                            dosage={r.dosage ?? undefined}
                            variant="light"
                            targetLang={displayLang}
                          />
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        )}

        {panel === "add" && (
          <ProviderAddRecord
            token={token}
            copy={formStrings}
            layout="page"
            dir={entryLang === "ar" ? "rtl" : "ltr"}
            onSaved={reloadRecords}
          />
        )}

        <footer className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-4 text-center space-y-1">
          <p className="text-xs text-slate-600">{portalStrings.footerLegal}</p>
          <p className="text-xs text-slate-400">{portalStrings.footerOwnership}</p>
        </footer>
      </div>
    </div>
  );
}
