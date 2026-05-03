"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RedirectIfPatient } from "@/components/auth/RedirectIfProvider";

export default function ProviderLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/provider/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      if (data.role === "ORG_ADMIN") {
        window.location.replace("/provider/organization");
      } else {
        window.location.replace("/provider/dashboard");
      }
    } catch (e: any) {
      console.error("Login failed:", e);
      setError(e.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-6">
      <RedirectIfPatient />
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
           <Link href="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors mb-6">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              <span className="text-xs font-bold uppercase tracking-widest">Patient Login</span>
           </Link>
           <h1 className="text-2xl font-bold text-slate-50 tracking-tight">Provider Portal</h1>
           <p className="text-slate-500 text-sm mt-2">Sign in to manage records or verify staff.</p>
        </div>

        <form onSubmit={handleLogin} className="bg-gray-900 border border-slate-800 rounded-3xl p-8 space-y-4 shadow-2xl shadow-black/50">
          {error && (
            <div className="bg-red-950/50 border border-red-800 text-red-400 p-3 rounded-xl text-xs font-medium text-center">
              {error}
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email</label>
            <input 
              type="text" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="admin@123" 
              className="w-full h-12 bg-slate-950 border border-slate-700 text-slate-50 rounded-2xl px-4 outline-none focus:border-teal-500 transition-colors" 
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••" 
              className="w-full h-12 bg-slate-950 border border-slate-700 text-slate-50 rounded-2xl px-4 outline-none focus:border-teal-500 transition-colors" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full h-12 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-2xl transition-all disabled:opacity-50 mt-2 shadow-lg shadow-teal-600/20"
          >
            {loading ? "Verifying..." : "Login"}
          </button>

          <div className="pt-4 text-center">
            <Link href="/provider/register" className="text-xs text-slate-500 hover:text-teal-500 transition-colors font-medium">
              Register a new organization
            </Link>
          </div>
        </form>

        <p className="text-center text-xs text-slate-600 mt-8">
           Authorized healthcare personnel only.
        </p>
      </div>
    </main>
  );
}
