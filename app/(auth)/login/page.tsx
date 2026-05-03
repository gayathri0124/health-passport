"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PinInput } from "@/components/auth/PinInput";
import { RedirectIfProvider } from "@/components/auth/RedirectIfProvider";

export default function LoginPage() {
  const router = useRouter();
  const [patientId, setPatientId] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("hp_patient_id");
    if (saved) setPatientId(saved);
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId, pin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem("hp_patient_name", data.name ?? "");
      router.push("/dashboard");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed");
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col">
      <RedirectIfProvider />

      {/* Top bar */}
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

      {/* Form area */}
      <div className="flex-1 flex items-start justify-center px-4 pt-10 sm:pt-16 pb-12">
        <div className="w-full max-w-sm">

          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-slate-50 tracking-tight">Welcome back</h1>
            <p className="text-slate-400 text-sm mt-1.5">Enter your Passport ID and PIN to continue.</p>
          </div>

          <div className="bg-gray-900 border border-slate-800 rounded-2xl shadow-xl shadow-black/50 p-6 space-y-5">

            <div className="space-y-1.5">
              <label className="block text-slate-300 text-sm font-medium">Passport ID</label>
              <input
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Paste your Passport ID"
                className="w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 placeholder:text-slate-600 rounded-xl px-3 text-sm font-mono focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-colors"
              />
              <p className="text-xs text-slate-600">
                Your ID starts with &quot;c&quot; — saved after registration.
              </p>
            </div>

            <PinInput value={pin} onChange={setPin} label="4-digit PIN" />

            {error && (
              <div className="flex items-center gap-2.5 bg-red-950 border border-red-800 rounded-xl px-4 py-3">
                <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading || pin.length !== 4 || !patientId}
              className="w-full h-11 bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              {loading ? "Opening…" : "Open Passport"}
            </button>
          </div>

          <p className="text-center text-sm text-slate-500 mt-5">
            New here?{" "}
            <Link href="/register" className="text-rose-400 font-medium hover:text-rose-300 transition-colors">
              Create a passport
            </Link>
          </p>

          <div className="mt-10 border-t border-slate-900 pt-6 text-center">
            <Link href="/provider/login" className="text-xs font-semibold text-slate-600 hover:text-teal-400 transition-colors uppercase tracking-widest">
              Healthcare Provider / Admin?
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
