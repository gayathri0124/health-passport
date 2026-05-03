"use client";

import { useEffect, useState } from "react";

interface DoctorAuthGuardProps {
  token: string;
  onAuthenticated: () => void;
  sessionRole: string | null;
  hasConsent: boolean;
}

export function DoctorAuthGuard({ token, onAuthenticated, sessionRole, hasConsent }: DoctorAuthGuardProps) {
  const [mode, setMode] = useState<"login" | "register">(!sessionRole ? "login" : "login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [orgType, setOrgType] = useState("NGO");

  // Automatically authenticate if session exists and hasConsent is already true
  // or if we just want to bypass consent altogether
  useEffect(() => {
    if (sessionRole && !hasConsent) {
      // If we have a session but no consent, auto-grant consent for providers
      const autoConsent = async () => {
        try {
          const res = await fetch(`/api/view/${token}/consent`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pin: "BYPASS_VERIFIED" }),
          });
          if (res.ok) {
            onAuthenticated();
          }
        } catch (e) {
          console.error("Auto-consent failed:", e);
        }
      };
      autoConsent();
    }
  }, [sessionRole, hasConsent, token, onAuthenticated]);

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
      window.location.reload(); // Refresh to update session
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/provider/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, organizationName: org, orgType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.location.reload();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (sessionRole) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mb-4"></div>
        <p className="text-slate-500 font-medium">Authenticating clinical access...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {mode === "login" ? "Provider Portal" : "Healthcare Registration"}
          </h2>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed px-4">
            {mode === "login" ? "Sign in to your verified account to view records" : "Create an account for verification"}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-medium">
             <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             {error}
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all" />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all" />
            <button type="submit" disabled={loading} className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all disabled:opacity-50">
              {loading ? "Signing in..." : "Continue"}
            </button>
            <button type="button" onClick={() => setMode("register")} className="w-full text-sm text-slate-500 hover:text-teal-600 font-medium">New provider? Register here</button>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-teal-500" />
            <input type="email" placeholder="Organization Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-teal-500" />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-teal-500" />
            <div className="grid grid-cols-2 gap-3">
               <input placeholder="Organization" value={org} onChange={e => setOrg(e.target.value)} className="h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-teal-500" />
               <select value={orgType} onChange={e => setOrgType(e.target.value)} className="h-12 px-4 rounded-xl border border-slate-200 outline-none focus:border-teal-500 bg-white">
                  <option value="NGO">NGO</option>
                  <option value="HOSPITAL">Hospital</option>
                  <option value="CLINIC">Clinic</option>
                  <option value="CAMP">Refugee Camp</option>
               </select>
            </div>
            <button type="submit" disabled={loading} className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all disabled:opacity-50">
              {loading ? "Creating account..." : "Register for Approval"}
            </button>
            <button type="button" onClick={() => setMode("login")} className="w-full text-sm text-slate-500 hover:text-teal-600 font-medium">Already have an account? Sign in</button>
          </form>
        )}
      </div>
    </div>
  );
}
