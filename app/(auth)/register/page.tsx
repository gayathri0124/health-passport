"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PinInput } from "@/components/auth/PinInput";
import { RedirectIfProvider } from "@/components/auth/RedirectIfProvider";
import { LANGUAGES, BLOOD_TYPES } from "@/types";
import type { Language } from "@/types";

type Step = 0 | 1 | 2 | 3;

const STEP_LABELS = ["Personal info", "Medical profile", "Set PIN"];

// Flag emojis & brief description in each language's own script
const LANG_META: Record<Language, { flag: string; selfDesc: string }> = {
  en: { flag: "🇬🇧", selfDesc: "I want to see content in English" },
  ar: { flag: "🇸🇦", selfDesc: "أريد رؤية المحتوى باللغة العربية" },
  fr: { flag: "🇫🇷", selfDesc: "Je veux voir le contenu en français" },
  es: { flag: "🇪🇸", selfDesc: "Quiero ver el contenido en español" },
  uk: { flag: "🇺🇦", selfDesc: "Я хочу бачити вміст українською мовою" },
  sw: { flag: "🇰🇪", selfDesc: "Nataka kuona maudhui kwa Kiswahili" },
};

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    dateOfBirth: "",
    nationality: "",
    unhcrNumber: "",
    bloodType: "Unknown",
    languagePreference: "en" as Language,
    pin: "",
    pinConfirm: "",
  });

  const set = (key: keyof typeof form, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const selectLanguage = (code: Language) => {
    set("languagePreference", code);
    // persist immediately so the rest of the app can read it
    localStorage.setItem("hp_lang", code);
    setStep(1);
  };

  const handleSubmit = async () => {
    if (form.pin !== form.pinConfirm) {
      setError("PINs do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          dateOfBirth: form.dateOfBirth,
          nationality: form.nationality,
          unhcrNumber: form.unhcrNumber || undefined,
          bloodType: form.bloodType,
          languagePreference: form.languagePreference,
          pin: form.pin,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem("hp_patient_id", data.patientId);
      localStorage.setItem("hp_patient_name", data.name ?? form.name);
      router.push("/dashboard");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 placeholder:text-slate-600 rounded-xl px-3 text-sm focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-colors";
  const selectClass = "w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 rounded-xl px-3 text-sm focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-colors";

  /* ── Step 0: Language picker ── */
  if (step === 0) {
    return (
      <main className="min-h-screen bg-slate-950 flex flex-col">
        <RedirectIfProvider />
        <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center gap-3">
          <Link href="/" className="text-slate-500 hover:text-slate-300 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-rose-400 to-rose-600 rounded-md flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
              </svg>
            </div>
            <span className="text-slate-50 text-sm font-semibold">Health Passport</span>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center px-5 py-10">
          <div className="w-full max-w-sm">
            {/* Headline in all 6 languages */}
            <div className="text-center mb-8 space-y-1">
              <p className="text-rose-400 text-xs font-medium uppercase tracking-widest mb-3">Choose your language</p>
              <p className="text-slate-50 text-xl font-semibold">What is your language?</p>
              <p className="text-slate-400 text-sm">ما هي لغتك؟ · Quelle est votre langue? · ¿Cuál es tu idioma?</p>
              <p className="text-slate-500 text-xs mt-1">Яка ваша мова? · Lugha yako ni gani?</p>
            </div>

            <div className="space-y-2.5">
              {LANGUAGES.map((l) => {
                const meta = LANG_META[l.code];
                return (
                  <button
                    key={l.code}
                    onClick={() => selectLanguage(l.code)}
                    className="w-full flex items-center gap-4 bg-gray-900 border border-slate-800 hover:border-rose-500/50 hover:bg-gray-800 rounded-2xl px-5 py-4 text-left transition-all active:scale-[0.98] group"
                  >
                    <span className="text-3xl shrink-0">{meta.flag}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-50 font-semibold text-base leading-tight">{l.nativeLabel}</p>
                      <p className="text-slate-500 text-xs mt-0.5 leading-tight truncate">{meta.selfDesc}</p>
                    </div>
                    <svg className="w-4 h-4 text-slate-600 group-hover:text-rose-400 transition-colors shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </button>
                );
              })}
            </div>

            <p className="text-center text-sm text-slate-500 mt-6">
              Already have one?{" "}
              <Link href="/login" className="text-rose-400 font-medium hover:text-rose-300 transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    );
  }

  /* ── Steps 1–3 ── */
  return (
    <main className="min-h-screen bg-slate-950 flex flex-col">
      <RedirectIfProvider />

      {/* Top bar */}
      <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center gap-3">
        <button
          onClick={() => setStep((s) => (s - 1) as Step)}
          className="text-slate-500 hover:text-slate-300 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-rose-400 to-rose-600 rounded-md flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
            </svg>
          </div>
          <span className="text-slate-50 text-sm font-semibold">Health Passport</span>
        </div>

        {/* Selected language chip */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-lg">{LANG_META[form.languagePreference].flag}</span>
          <button
            onClick={() => setStep(0)}
            className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
          >
            {LANGUAGES.find(l => l.code === form.languagePreference)?.nativeLabel}
          </button>

          {/* Step dots */}
          <div className="flex items-center gap-1.5 ml-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`rounded-full transition-all duration-200 ${
                  s < step ? "w-2 h-2 bg-rose-500" : s === step ? "w-6 h-2 bg-rose-500" : "w-2 h-2 bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Form area */}
      <div className="flex-1 flex items-start justify-center px-4 pt-8 sm:pt-12 pb-12">
        <div className="w-full max-w-sm">

          <div className="mb-6">
            <p className="text-rose-400 text-xs font-medium uppercase tracking-widest mb-1">
              Step {step} of 3
            </p>
            <h1 className="text-2xl font-semibold text-slate-50 tracking-tight">
              {STEP_LABELS[step - 1]}
            </h1>
          </div>

          <div className="bg-gray-900 border border-slate-800 rounded-2xl shadow-xl shadow-black/50 p-6 space-y-4">

            {step === 1 && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">Full name</label>
                  <input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="As shown on any ID document"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">Date of birth</label>
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => set("dateOfBirth", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">Nationality</label>
                  <input
                    value={form.nationality}
                    onChange={(e) => set("nationality", e.target.value)}
                    placeholder="e.g. Syrian, Afghan, Ukrainian"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">
                    UNHCR Case Number{" "}
                    <span className="text-slate-500 font-normal">(optional)</span>
                  </label>
                  <input
                    value={form.unhcrNumber}
                    onChange={(e) => set("unhcrNumber", e.target.value)}
                    placeholder="e.g. 100-23C00001"
                    className={inputClass}
                  />
                  <p className="text-xs text-slate-500">
                    Found on your UNHCR registration card. Helps prevent duplicate records.
                  </p>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-slate-300 text-sm font-medium">Blood type</label>
                  <select
                    value={form.bloodType}
                    onChange={(e) => set("bloodType", e.target.value)}
                    className={selectClass}
                  >
                    {BLOOD_TYPES.map((bt) => (
                      <option key={bt} value={bt}>{bt}</option>
                    ))}
                  </select>
                </div>
                <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex gap-3">
                  <svg className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                  </svg>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    You&apos;ll add allergies, medications, and conditions after registration.
                  </p>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <PinInput value={form.pin} onChange={(v) => set("pin", v)} label="Create a 4-digit PIN" />
                {form.pin.length === 4 && (
                  <PinInput value={form.pinConfirm} onChange={(v) => set("pinConfirm", v)} label="Confirm your PIN" />
                )}
                <div className="bg-amber-950 border border-amber-800 rounded-xl p-4 flex gap-3">
                  <svg className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  <p className="text-sm text-amber-300 leading-relaxed">
                    Remember this PIN. There is no email recovery — you own your data.
                  </p>
                </div>
              </>
            )}

            {error && (
              <div className="flex items-center gap-2.5 bg-red-950 border border-red-800 rounded-xl px-4 py-3">
                <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {step < 3 ? (
              <button
                onClick={() => setStep((s) => (s + 1) as Step)}
                disabled={
                  (step === 1 && (!form.name || !form.dateOfBirth || !form.nationality)) ||
                  (step === 2 && !form.bloodType)
                }
                className="w-full h-11 bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading || form.pin.length !== 4 || form.pin !== form.pinConfirm}
                className="w-full h-11 bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
              >
                {loading ? "Creating…" : "Create Passport"}
              </button>
            )}
          </div>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have one?{" "}
            <Link href="/login" className="text-rose-400 font-medium hover:text-rose-300 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
