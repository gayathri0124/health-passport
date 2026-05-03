"use client";

import { useState } from "react";

interface BrandNameGroup {
  region: string;
  names: string[];
}

interface PharmacistPhrase {
  language: string;
  phrase: string;
}

interface Labels {
  genericName: string;
  drugClass: string;
  brandNames: string;
  dosageNotes: string;
  pharmacistPhrase: string;
  warning: string;
}

interface ContinuityData {
  genericName: string;
  drugClass: string;
  brandNames: BrandNameGroup[];
  dosageNotes: string;
  // single-language mode (provider view)
  pharmacistPhrase?: string;
  // multi-language mode (patient view)
  pharmacistPhrases?: PharmacistPhrase[];
  warning: string;
  labels?: Labels;
  singleLang: boolean;
}

interface MedicationContinuityAssistantProps {
  medicationName: string;
  dosage?: string;
  /** "dark" = patient app (default), "light" = provider/QR view */
  variant?: "dark" | "light";
  /** When set, API returns everything in this language (provider view) */
  targetLang?: string;
}

const DEFAULT_LABELS: Labels = {
  genericName: "WHO Generic Name (INN)",
  drugClass: "Drug Class",
  brandNames: "Known Brand Names by Region",
  dosageNotes: "Dosage Notes",
  pharmacistPhrase: "Show This to a Pharmacist",
  warning: "Note",
};

export function MedicationContinuityAssistant({
  medicationName,
  dosage,
  variant = "dark",
  targetLang,
}: MedicationContinuityAssistantProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ContinuityData | null>(null);
  const [error, setError] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const light = variant === "light";

  const handleFetch = async () => {
    if (data) { setOpen(true); return; }
    setLoading(true);
    setError("");
    try {
      // Try to get user's location context for better regional mapping
      let locationContext = "";
      try {
        locationContext = Intl.DateTimeFormat().resolvedOptions().timeZone;
      } catch (e) { /* ignore */ }

      const res = await fetch("/api/medication-continuity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          medicationName, 
          dosage, 
          targetLang,
          locationContext 
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json);
      setOpen(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  const copyPhrase = (phrase: string, idx: number) => {
    navigator.clipboard.writeText(phrase);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  // Styles keyed by variant
  const s = light
    ? {
        wrap: "bg-emerald-50 border border-emerald-200 rounded-xl overflow-hidden mt-3",
        btn: "w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-emerald-100/60 transition-colors",
        iconWrap: "w-7 h-7 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center shrink-0",
        icon: "w-3.5 h-3.5 text-emerald-600",
        title: "text-sm font-semibold text-emerald-800",
        subtitle: "text-xs text-emerald-600/70 mt-0.5",
        chevron: "w-4 h-4 text-emerald-400 shrink-0 transition-transform",
        divider: "border-t border-emerald-200 px-4 pb-4 pt-4 space-y-4",
        label: "text-[10px] font-semibold text-emerald-700/60 uppercase tracking-widest mb-1",
        genericBadge: "bg-emerald-100 border border-emerald-300 text-emerald-800 text-sm font-semibold px-3 py-1 rounded-lg",
        classBadge: "bg-white border border-slate-200 text-slate-600 text-sm px-3 py-1 rounded-lg",
        regionCard: "bg-white border border-slate-100 rounded-xl px-3 py-2.5",
        regionLabel: "text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5",
        namePill: "text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md",
        dosageBox: "bg-amber-50 border border-amber-200 rounded-xl px-4 py-3",
        dosageLabel: "text-[11px] font-semibold text-amber-700 uppercase tracking-widest mb-1",
        dosageText: "text-sm text-amber-800 leading-relaxed",
        phraseCard: "bg-white border border-slate-100 rounded-xl px-4 py-3 flex items-start justify-between gap-3",
        phraseLabel: "text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1",
        phraseText: "text-sm text-slate-800 leading-relaxed",
        copyBtn: "shrink-0 text-slate-400 hover:text-slate-600 transition-colors mt-0.5",
        warnBox: "flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3",
        warnText: "text-xs text-slate-500 leading-relaxed",
        errBox: "px-4 pb-3",
        errText: "text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2",
      }
    : {
        wrap: "bg-gray-900 border border-emerald-900/60 rounded-2xl overflow-hidden",
        btn: "w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-white/4 transition-colors",
        iconWrap: "w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0",
        icon: "w-4 h-4 text-emerald-400",
        title: "text-sm font-semibold text-emerald-300",
        subtitle: "text-xs text-slate-500 mt-0.5",
        chevron: "w-4 h-4 text-slate-500 shrink-0 transition-transform",
        divider: "border-t border-slate-800 px-5 pb-5 pt-4 space-y-5",
        label: "text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1",
        genericBadge: "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-semibold px-3 py-1 rounded-lg",
        classBadge: "bg-slate-800 border border-slate-700 text-slate-300 text-sm px-3 py-1 rounded-lg",
        regionCard: "bg-slate-800/60 border border-slate-700/60 rounded-xl px-3 py-2.5",
        regionLabel: "text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5",
        namePill: "text-xs text-slate-200 bg-slate-700 px-2 py-0.5 rounded-md",
        dosageBox: "bg-amber-950/40 border border-amber-800/40 rounded-xl px-4 py-3",
        dosageLabel: "text-[11px] font-semibold text-amber-400 uppercase tracking-widest mb-1",
        dosageText: "text-sm text-amber-200/80 leading-relaxed",
        phraseCard: "bg-slate-800/60 border border-slate-700/60 rounded-xl px-4 py-3 flex items-start justify-between gap-3",
        phraseLabel: "text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1",
        phraseText: "text-sm text-slate-200 leading-relaxed",
        copyBtn: "shrink-0 text-slate-500 hover:text-slate-300 transition-colors mt-0.5",
        warnBox: "flex items-start gap-2.5 bg-slate-800/40 border border-slate-700/40 rounded-xl px-4 py-3",
        warnText: "text-xs text-slate-400 leading-relaxed",
        errBox: "px-5 pb-4",
        errText: "text-red-400 text-xs bg-red-950 border border-red-900 rounded-xl px-3 py-2",
      };

  const labels = data?.labels ?? DEFAULT_LABELS;

  return (
    <div className={s.wrap}>
      {/* Header button */}
      <button
        onClick={open ? () => setOpen(false) : handleFetch}
        className={s.btn}
      >
        <div className={s.iconWrap}>
          <svg className={s.icon} fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className={s.title}>Find equivalent medication</p>
          <p className={s.subtitle}>
            {light
              ? "Drug not available locally? Get generic name, regional brands & dosage notes"
              : "Can't find this medication? Get equivalent names & pharmacist phrases"}
          </p>
        </div>
        {loading ? (
          <span className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin shrink-0" />
        ) : (
          <svg className={`${s.chevron} ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {error && (
        <div className={s.errBox}>
          <p className={s.errText}>{error}</p>
        </div>
      )}

      {open && data && (
        <div className={s.divider}>

          {/* Generic name + drug class */}
          <div className="flex items-start gap-3 flex-wrap">
            <div>
              <p className={s.label}>{labels.genericName}</p>
              <span className={s.genericBadge}>{data.genericName}</span>
            </div>
            <div>
              <p className={s.label}>{labels.drugClass}</p>
              <span className={s.classBadge}>{data.drugClass}</span>
            </div>
          </div>

          {/* Brand names by region */}
          <div>
            <p className={s.label}>{labels.brandNames}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              {data.brandNames.filter(g => g.names.length > 0).map((group) => (
                <div key={group.region} className={s.regionCard}>
                  <p className={s.regionLabel}>{group.region}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.names.map((name) => (
                      <span key={name} className={s.namePill}>{name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dosage notes */}
          {data.dosageNotes && (
            <div className={s.dosageBox}>
              <p className={s.dosageLabel}>{labels.dosageNotes}</p>
              <p className={s.dosageText}>{data.dosageNotes}</p>
            </div>
          )}

          {/* Pharmacist phrase(s) */}
          <div>
            <p className={s.label}>{labels.pharmacistPhrase}</p>
            <div className="space-y-2 mt-2">
              {/* Single-language mode (provider view) */}
              {data.singleLang && data.pharmacistPhrase && (
                <div className={s.phraseCard}>
                  <div className="flex-1 min-w-0">
                    <p className={s.phraseText}>{data.pharmacistPhrase}</p>
                  </div>
                  <button onClick={() => copyPhrase(data.pharmacistPhrase!, 0)} className={s.copyBtn} title="Copy">
                    {copiedIdx === 0 ? (
                      <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                      </svg>
                    )}
                  </button>
                </div>
              )}

              {/* Multi-language mode (patient view) */}
              {!data.singleLang && data.pharmacistPhrases?.map((p, i) => (
                <div key={i} className={s.phraseCard}>
                  <div className="flex-1 min-w-0">
                    <p className={s.phraseLabel}>{p.language}</p>
                    <p className={s.phraseText}>{p.phrase}</p>
                  </div>
                  <button onClick={() => copyPhrase(p.phrase, i)} className={s.copyBtn} title="Copy">
                    {copiedIdx === i ? (
                      <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                      </svg>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Safety warning */}
          {data.warning && (
            <div className={s.warnBox}>
              <svg className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              <p className={s.warnText}>{data.warning}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
