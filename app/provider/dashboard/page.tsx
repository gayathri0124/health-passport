"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProviderDashboard() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (!res.ok || !data.providerId) {
          router.push("/provider/login");
          return;
        }
        setSession(data);
      } catch (e) {
        router.push("/provider/login");
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, [router]);

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
       <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-6 sm:p-10">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Staff Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {session?.name}</p>
          </div>
          <button 
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              window.location.href = "/provider/login";
            }}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold px-5 py-2.5 rounded-2xl transition-all"
          >
            Logout
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-900 border border-slate-800 rounded-3xl p-8 space-y-4 shadow-2xl">
            <div className="w-12 h-12 bg-teal-500/10 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 17h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold">Scan Patient QR</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Scan a patient's Health Passport QR code to view their medical history and add new records.
            </p>
            <div className="pt-2">
               <p className="text-xs text-slate-600 bg-slate-950 p-3 rounded-xl border border-slate-800 italic">
                 "Use your mobile device's camera to scan the QR code presented by the patient."
               </p>
            </div>
          </div>

          <div className="bg-gray-900 border border-slate-800 rounded-3xl p-8 space-y-4 shadow-2xl">
            <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold">Trusted Records</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              All records you add are automatically signed by your organization and marked as verified.
            </p>
            <div className="pt-2">
               <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  Verified Provider Status
               </div>
            </div>
          </div>
        </div>

        {session?.role === "ORG_ADMIN" && (
          <div className="mt-8">
            <Link href="/provider/organization">
              <div className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-4 rounded-2xl flex items-center justify-between transition-all border border-slate-700">
                <span className="font-semibold">Manage Organization & Staff</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </div>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
