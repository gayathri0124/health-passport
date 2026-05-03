"use client";

import { useRef, useState } from "react";
import { cn, calculateAge } from "@/lib/utils";

interface EmergencyCardProps {
  patient: {
    name: string;
    dateOfBirth: string;
    bloodType: string;
    nationality: string;
  };
  criticalAllergies: { title: string; description: string }[];
  criticalMedications: { title: string; description?: string; dosage?: string; frequency?: string }[];
  emergencyLabels: {
    doNotGive: string;
    criticalAllergy: string;
    bloodType: string;
    currentMedications: string;
  };
  showDownload?: boolean;
  /** `app`: patient-facing dark-theme page. `web`: light clinical layout for QR / provider link. */
  variant?: "app" | "web";
  idleAllergyNote?: string;
  idleMedicationNote?: string;
}

export function EmergencyCard({
  patient,
  criticalAllergies,
  criticalMedications,
  emergencyLabels,
  showDownload = false,
  variant = "app",
  idleAllergyNote,
  idleMedicationNote,
}: EmergencyCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const noAllergyCopy = idleAllergyNote ?? "No critical allergies on record";
  const noMedCopy = idleMedicationNote ?? "No medications on record";

  const handleDownload = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(cardRef.current, { scale: 2, useCORS: true });
      const link = document.createElement("a");
      link.download = `emergency-card-${patient.name.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => window.print();
  const ageYears = calculateAge(patient.dateOfBirth);

  const web = variant === "web";

  const shell = cn(
    "rounded-2xl overflow-hidden shadow-md",
    web
      ? "bg-white ring-1 ring-slate-200/90 shadow-slate-200/80"
      : "bg-white border-2 border-red-600/95 shadow-black/40"
  );

  const headerBg = web
    ? "bg-gradient-to-br from-teal-600 via-teal-700 to-slate-900"
    : "bg-gradient-to-r from-red-700 to-red-600";

  const headerTitleMuted = web ? "text-teal-100" : "text-red-100";
  const headerTagline =
    variant === "web" ? "text-teal-200/95" : headerTitleMuted;

  const badgeRing = web ? "shadow-inner ring-1 ring-white/60" : "";

  const allergyPane = cn(
    "min-h-[120px]",
    web ? "bg-rose-50/90 border border-rose-100/80 lg:border-0 lg:rounded-none" : "bg-red-50 border-b lg:border-b-0 border-red-100"
  );

  const medPane = cn("min-h-[120px]", web ? "bg-slate-50/80" : "bg-white");

  return (
    <div className={cn("space-y-4", web && "max-w-3xl mx-auto w-full")}>
      <div ref={cardRef} className={cn(shell, web && "sm:rounded-3xl rounded-2xl")}>
        <div
          className={cn(
            "px-5 py-6 sm:px-8 sm:py-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5",
            headerBg,
            web && "rounded-t-2xl sm:rounded-t-3xl"
          )}
        >
          <div className="min-w-0 flex-1">
            <p className={cn("text-[10px] font-semibold uppercase tracking-[0.2em] mb-2", headerTagline)}>
              {variant === "web" ? "Emergency overview" : "Emergency medical snapshot"}
            </p>
            <h2 className="text-2xl sm:text-3xl xl:text-4xl font-semibold text-white tracking-tight leading-tight break-words">
              {patient.name}
            </h2>
            <p className={cn("text-sm sm:text-base mt-2", variant === "web" ? "text-slate-200" : headerTitleMuted)}>
              {patient.nationality}
              <span className="opacity-60"> · </span>
              {ageYears} years
            </p>
          </div>

          <div
            className={cn(
              "shrink-0 self-start sm:self-auto rounded-2xl bg-white px-5 py-4 sm:px-6 sm:py-5 text-center w-full sm:w-auto sm:min-w-[7.5rem]",
              badgeRing
            )}
          >
            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest leading-none">
              {emergencyLabels.bloodType}
            </p>
            <p
              className={cn(
                "font-black leading-none mt-2 tabular-nums tracking-tight",
                web ? "text-4xl sm:text-5xl text-slate-900" : "text-4xl sm:text-5xl text-red-600"
              )}
            >
              {patient.bloodType}
            </p>
          </div>
        </div>

        <div
          className={cn(
            "grid lg:grid-cols-2 lg:gap-0",
            web ? "divide-y lg:divide-y-0 lg:divide-x divide-slate-200" : "divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80"
          )}
        >
          {criticalAllergies.length > 0 ? (
            <div className={cn("p-5 sm:p-7", allergyPane)}>
              <p className="text-rose-700 text-[10px] font-bold uppercase tracking-[0.18em] mb-4">
                {emergencyLabels.criticalAllergy}
              </p>
              <ul className="space-y-3">
                {criticalAllergies.map((a, i) => (
                  <li
                    key={i}
                    className={cn(
                      "rounded-xl p-4 sm:p-4 border",
                      web ? "bg-white border-rose-100 shadow-sm" : "bg-white border-red-100"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">{a.title}</span>
                      <span className="bg-rose-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0">
                        {emergencyLabels.doNotGive}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{a.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className={cn("p-5 sm:p-7 flex items-center justify-center text-center", allergyPane)}>
              <p className="text-sm text-slate-500 max-w-xs">{noAllergyCopy}</p>
            </div>
          )}

          <div className={cn("p-5 sm:p-7", medPane)}>
            {criticalMedications.length > 0 ? (
              <>
                <p className="text-slate-600 text-[10px] font-bold uppercase tracking-[0.18em] mb-4">
                  {emergencyLabels.currentMedications}
                </p>
                <ul className="space-y-3">
                  {criticalMedications.map((m, i) => (
                    <li
                      key={i}
                      className={cn(
                        "rounded-xl p-4 border",
                        web ? "bg-white border-slate-200/90 shadow-sm" : "bg-slate-50 border-slate-100"
                      )}
                    >
                      <p className="font-semibold text-slate-900 text-[15px] leading-snug">{m.title}</p>
                      {(m.dosage || m.frequency) && (
                        <p className="text-sm text-teal-700/90 font-medium mt-1">
                          {m.dosage}
                          {m.dosage && m.frequency ? " · " : ""}
                          {m.frequency}
                        </p>
                      )}
                      {m.description && (
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{m.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="h-full min-h-[120px] flex items-center justify-center text-center px-4">
                <p className="text-sm text-slate-500 max-w-xs">{noMedCopy}</p>
              </div>
            )}
          </div>
        </div>

        <div
          className={cn(
            "px-5 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs border-t",
            web ? "bg-slate-50 border-slate-200 text-slate-500 rounded-b-2xl sm:rounded-b-3xl" : "bg-slate-900/5 border-slate-200 text-slate-400"
          )}
        >
          <span>Health Passport</span>
          <span className={web ? "text-slate-400" : "text-slate-400"}>For authorised clinical use · verify when possible</span>
        </div>
      </div>

      {showDownload && (
        <div className="flex gap-3 pt-1 max-w-xl">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className={cn(
              "flex-1 h-11 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2",
              web
                ? "bg-teal-700 hover:bg-teal-800 text-white"
                : "bg-slate-900 border border-slate-700 text-slate-300 hover:border-slate-500"
            )}
          >
            {downloading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/25 border-t-white rounded-full animate-spin" />
                Saving…
              </>
            ) : (
              "Save as image"
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className={cn(
              "h-11 px-6 rounded-xl text-sm font-medium transition-colors border",
              web
                ? "border-slate-300 text-slate-700 hover:bg-slate-100"
                : "border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300"
            )}
          >
            Print
          </button>
        </div>
      )}
    </div>
  );
}
