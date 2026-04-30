"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/layout/BottomNav";
import { LANGUAGES } from "@/types";
import type { Language } from "@/types";

export default function SharePage() {
  const [targetLang, setTargetLang] = useState<Language>("en");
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
    <main className="min-h-screen pb-24 bg-gray-50">
      <div className="bg-blue-900 text-white px-6 py-5">
        <Link href="/dashboard" className="text-blue-300 text-xl block mb-2">←</Link>
        <h1 className="text-2xl font-black">📱 Share with Doctor</h1>
        <p className="text-blue-300 text-sm mt-1">
          Generate a QR code your provider can scan
        </p>
      </div>

      <div className="px-4 py-6 space-y-5 max-w-md mx-auto">
        {/* Language selection */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="font-bold text-gray-900 mb-3">
            🌐 Doctor&apos;s Language
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Records will be automatically translated when the doctor scans your code.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => { setTargetLang(l.code); setQrUrl(null); }}
                className={`h-12 rounded-xl text-sm font-bold border-2 transition-colors ${
                  targetLang === l.code
                    ? "bg-blue-900 text-white border-blue-900"
                    : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"
                }`}
              >
                {l.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Info badges */}
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { icon: "⏱️", text: "Valid 72 hours" },
            { icon: "👁️", text: "Up to 10 views" },
            { icon: "🔒", text: "Secure link" },
          ].map((b) => (
            <div key={b.text} className="bg-blue-50 rounded-xl py-3 px-2">
              <div className="text-xl mb-1">{b.icon}</div>
              <p className="text-xs font-bold text-blue-800">{b.text}</p>
            </div>
          ))}
        </div>

        {/* Generate button */}
        {!qrUrl && (
          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full h-14 text-base font-bold bg-blue-900 hover:bg-blue-800 rounded-2xl"
          >
            {loading ? "Generating..." : "🔑 Generate QR Code"}
          </Button>
        )}

        {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3">{error}</p>}

        {/* QR Code */}
        {qrUrl && shareUrl && (
          <div className="bg-white border-2 border-blue-200 rounded-2xl p-6 text-center space-y-4">
            <p className="font-black text-blue-900">Show this to your doctor</p>
            <img src={qrUrl} alt="QR Code" className="mx-auto w-48 h-48 rounded-xl" />
            <p className="text-xs text-gray-400 font-mono break-all">{shareUrl}</p>
            <Button
              onClick={() => { setQrUrl(null); setShareUrl(null); }}
              variant="outline"
              className="w-full border-2 border-gray-200 font-bold"
            >
              Generate New Code
            </Button>
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  );
}
