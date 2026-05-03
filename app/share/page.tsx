"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BottomNav } from "@/components/layout/BottomNav";
import { RedirectIfProvider } from "@/components/auth/RedirectIfProvider";
import { LANGUAGES } from "@/types";
import type { Language } from "@/types";

export default function SharePage() {
  const [targetLang, setTargetLang] = useState<Language>("en");

  // Pre-select the patient's own language preference from registration
  useEffect(() => {
    const saved = localStorage.getItem("hp_lang") as Language | null;
    if (saved) setTargetLang(saved);
  }, []);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    setQrUrl(null);

    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxViews: 10 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const url = `${data.url}?lang=${targetLang}`;
      setShareUrl(url);

      const { generateQRDataUrl } = await import("@/lib/qr");
      const qr = await generateQRDataUrl(url);
      setQrUrl(qr);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to generate QR code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pb-20 md:pb-0 md:pl-60 bg-slate-950">
      <RedirectIfProvider />

      {/* Page header */}
      <div className="bg-slate-950 border-b border-slate-800 px-5 sm:px-7 py-4">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <Link href="/dashboard" className="text-slate-500 hover:text-slate-300 transition-colors md:hidden">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-slate-50 tracking-tight">Share records</h1>
            <p className="text-slate-500 text-xs mt-0.5">Generate a QR code your provider can scan</p>
          </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-5 sm:px-7 py-6 space-y-5">

        {/* Language selector */}
        <div className="bg-gray-900 border border-slate-800 rounded-2xl shadow-lg shadow-black/30 p-5">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-semibold text-slate-50">Provider language</p>
            <span className="text-xs text-rose-400 font-medium bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-md">
              {LANGUAGES.find((l) => l.code === targetLang)?.label}
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Records auto-translate when your provider scans the QR code.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => { setTargetLang(l.code); setQrUrl(null); }}
                className={`h-10 rounded-xl text-sm font-medium border transition-all duration-200 ${
                  targetLang === l.code
                    ? "bg-rose-500/10 border-rose-500 text-rose-400"
                    : "bg-gray-900 border-slate-700 text-slate-300 hover:border-slate-500"
                }`}
              >
                {l.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Info chips */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            {
              icon: (
                <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              text: "Valid 72 hours",
            },
            {
              icon: (
                <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              ),
              text: "Up to 10 views",
            },
            {
              icon: (
                <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              ),
              text: "Secure link",
            },
          ].map((item) => (
            <div key={item.text} className="bg-slate-900 border border-slate-800 rounded-xl py-3 px-2 flex flex-col items-center gap-1.5">
              {item.icon}
              <p className="text-xs text-slate-400 font-medium text-center">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Generate button */}
        {!qrUrl && (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full h-11 bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-rose-500/25 disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating…
              </>
            ) : (
              "Generate QR Code"
            )}
          </button>
        )}

        {error && (
          <div className="flex items-center gap-2.5 bg-red-950 border border-red-800 rounded-xl px-4 py-3">
            <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* QR result */}
        {qrUrl && shareUrl && (
          <div className="bg-gray-900 border border-slate-800 rounded-2xl shadow-lg shadow-black/30 p-6 text-center space-y-4">
            <p className="text-sm font-semibold text-slate-50">Show this to your provider</p>
            {/* QR on white island */}
            <div className="inline-block p-4 bg-white rounded-2xl">
              <img src={qrUrl} alt="QR Code" className="w-44 h-44 rounded-xl" />
            </div>
            <p className="text-xs text-slate-600 font-mono break-all px-2">{shareUrl}</p>
            <button
              onClick={() => { setQrUrl(null); setShareUrl(null); }}
              className="w-full h-10 rounded-xl border border-slate-700 text-sm font-medium text-slate-400 hover:border-slate-500 hover:text-slate-300 transition-colors"
            >
              Generate new code
            </button>
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  );
}
