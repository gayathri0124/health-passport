"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RedirectIfPatient } from "@/components/auth/RedirectIfProvider";

export default function ProviderRegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    organizationName: "",
    orgType: "NGO"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/provider/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      // Success - Redirect to organization dashboard
      window.location.replace("/provider/organization");
    } catch (e: any) {
      console.error("Registration failed:", e);
      setError(e.message || "Registration failed. Please check your information.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center py-12 px-6">
      <RedirectIfPatient />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
           <h1 className="text-2xl font-bold text-slate-50 tracking-tight">Register Organization</h1>
           <p className="text-slate-500 text-sm mt-2">Create a trusted profile for your clinic or NGO.</p>
        </div>

        <form onSubmit={handleRegister} className="bg-gray-900 border border-slate-800 rounded-3xl p-8 space-y-4 shadow-2xl shadow-black/50">
          {error && (
            <div className="bg-red-950/50 border border-red-800 text-red-400 p-3 rounded-xl text-xs font-medium text-center">
              {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Admin Name</label>
              <input 
                name="name"
                type="text" 
                required
                value={formData.name} 
                onChange={handleChange} 
                placeholder="Dr. Jane Doe" 
                className="w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 rounded-2xl px-4 outline-none focus:border-teal-500 transition-colors text-sm" 
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Work Email</label>
              <input 
                name="email"
                type="email" 
                required
                value={formData.email} 
                onChange={handleChange} 
                placeholder="jane@organization.org" 
                className="w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 rounded-2xl px-4 outline-none focus:border-teal-500 transition-colors text-sm" 
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
              <input 
                name="password"
                type="password" 
                required
                value={formData.password} 
                onChange={handleChange} 
                placeholder="••••••••" 
                className="w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 rounded-2xl px-4 outline-none focus:border-teal-500 transition-colors text-sm" 
              />
            </div>

            <div className="h-px bg-slate-800 my-2" />

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Organization Name</label>
              <input 
                name="organizationName"
                type="text" 
                required
                value={formData.organizationName} 
                onChange={handleChange} 
                placeholder="Hope Refugee Clinic" 
                className="w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 rounded-2xl px-4 outline-none focus:border-teal-500 transition-colors text-sm" 
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Type</label>
              <select 
                name="orgType"
                value={formData.orgType} 
                onChange={handleChange}
                className="w-full h-11 bg-slate-950 border border-slate-700 text-slate-50 rounded-2xl px-4 outline-none focus:border-teal-500 transition-colors text-sm appearance-none"
              >
                <option value="NGO">NGO (International)</option>
                <option value="CLINIC">Local Clinic</option>
                <option value="HOSPITAL">Hospital</option>
                <option value="CAMP">Refugee Camp Facility</option>
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full h-12 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-2xl transition-all disabled:opacity-50 mt-4 shadow-lg shadow-teal-600/20"
          >
            {loading ? "Registering..." : "Create NGO Account"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-8">
           Already have an account? <Link href="/provider/login" className="text-teal-500 font-bold hover:underline">Login</Link>
        </p>
      </div>
    </main>
  );
}
