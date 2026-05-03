"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface AnalyticsData {
  summary: {
    totalRecords: number;
    lastUpdated: string;
  };
  symptoms: Array<{ name: string; count: number; locations: string[] }>;
  vaccinations: Array<{ name: string; count: number; locations: string[] }>;
  medications: Array<{ name: string; count: number; locations: string[] }>;
  conditions: Array<{ name: string; count: number; locations: string[] }>;
  campStats: Array<{
    name: string;
    totalRecords: number;
    topSymptoms: Array<{ symptom: string; count: number }>;
  }>;
  alerts: Array<{ type: string; severity: string; message: string }>;
}

export default function AnalyticsDashboard() {
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch("/api/provider/analytics");
        if (!res.ok) {
          if (res.status === 401) router.push("/provider/login");
          throw new Error("Failed to fetch");
        }
        const analytics = await res.json();
        setData(analytics);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [router]);

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
    </div>
  );

  if (!data) return <div>Error loading data.</div>;

  const maxCount = Math.max(
    ...data.symptoms.map(s => s.count),
    ...data.medications.map(m => m.count),
    ...data.conditions.map(c => c.count),
    1
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-6 sm:p-10 pb-24">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-teal-500/10 text-teal-500 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md border border-teal-500/20">
                Live Insights
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Public Health Dashboard</h1>
            <p className="text-slate-500 mt-1">Anonymized trend analysis across refugee clinics and camps.</p>
          </div>
          <Link href="/provider/dashboard" className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold px-5 py-2.5 rounded-2xl transition-all w-fit">
            Back to Dashboard
          </Link>
        </header>

        {/* Alerts Section */}
        {data.alerts.length > 0 && (
          <div className="mb-10 space-y-3">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">Critical Alerts</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.alerts.map((alert, i) => (
                <div key={i} className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  alert.severity === 'high' ? 'bg-rose-500/10 border-rose-500/30 text-rose-200' : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                }`}>
                  <div className={`mt-1 p-1 rounded-full ${alert.severity === 'high' ? 'bg-rose-500' : 'bg-amber-500'}`}>
                    <svg className="w-3 h-3 text-slate-950" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  </div>
                  <div className="text-sm font-medium">{alert.message}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Trends Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Symptom Trends */}
            <section className="bg-gray-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Symptom Prevalence
              </h2>
              <div className="space-y-6">
                {data.symptoms.length > 0 ? data.symptoms.map((s, i) => (
                  <div key={i} className="group">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-sm font-bold text-slate-300 group-hover:text-teal-400 transition-colors">{s.name}</span>
                      <span className="text-xs font-mono text-slate-500">{s.count} reports</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 rounded-full transition-all duration-1000"
                        style={{ width: `${(s.count / maxCount) * 100}%` }}
                      ></div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {s.locations.map((loc, j) => (
                        <span key={j} className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{loc}</span>
                      ))}
                    </div>
                  </div>
                )) : (
                  <p className="text-slate-600 italic text-sm">No symptoms meet the minimum privacy threshold (5+ cases).</p>
                )}
              </div>
            </section>

            {/* Medication Demand */}
            <section className="bg-gray-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.673.337a4 4 0 01-2.574.345l-2.387-.477a2 2 0 00-1.022.547l-1.162 1.162a2 2 0 00.586 3.414l7.352 1.47a2 2 0 001.216-.07l3.676-1.47a2 2 0 001.216-.07l7.352-1.47a2 2 0 00.586-3.414l-1.162-1.162z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 7V3m8 4v4m-8-4V3m-8 4v4m12 0v4m-8-4v4" /></svg>
                Medication Demand
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.medications.length > 0 ? data.medications.map((m, i) => (
                  <div key={i} className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Stock Risk</span>
                      <span className={`w-2 h-2 rounded-full ${m.count > 10 ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]' : 'bg-teal-500'}`}></span>
                    </div>
                    <div className="text-lg font-bold mb-1">{m.name}</div>
                    <div className="text-2xl font-mono text-slate-300 mb-2">{m.count} <span className="text-sm font-sans text-slate-600 font-normal">Active prescriptions</span></div>
                    <div className="h-1 w-full bg-slate-800 rounded-full">
                      <div className="h-full bg-rose-600 rounded-full" style={{ width: `${Math.min((m.count / 20) * 100, 100)}%` }}></div>
                    </div>
                  </div>
                )) : (
                  <p className="text-slate-600 italic text-sm col-span-2">No medications meet the privacy threshold.</p>
                )}
              </div>
            </section>
          </div>

          {/* Side Info Column */}
          <div className="space-y-8">
            {/* Camp Hotspots */}
            <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
              <h2 className="text-lg font-bold mb-6">Clinic/Camp Hotspots</h2>
              <div className="space-y-6">
                {data.campStats.length > 0 ? data.campStats.map((camp, i) => (
                  <div key={i} className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-300">{camp.name}</span>
                      <span className="text-xs bg-slate-800 text-slate-500 px-2 py-1 rounded-lg">{camp.totalRecords} total records</span>
                    </div>
                    {camp.topSymptoms.length > 0 ? (
                      <div className="space-y-2 pl-3 border-l-2 border-slate-800">
                        {camp.topSymptoms.slice(0, 2).map((ts, j) => (
                          <div key={j} className="flex justify-between text-xs text-slate-400">
                            <span>{ts.symptom}</span>
                            <span className="font-mono text-rose-500">{ts.count}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-600 italic pl-3">No specific outbreaks detected.</p>
                    )}
                  </div>
                )) : (
                  <p className="text-slate-600 italic text-sm">No camp data meets privacy threshold.</p>
                )}
              </div>
            </section>

            {/* Summary Stats */}
            <section className="bg-teal-950/20 border border-teal-500/20 rounded-3xl p-6 shadow-2xl">
              <h2 className="text-lg font-bold mb-4 text-teal-400">System Integrity</h2>
              <div className="space-y-4">
                <div className="flex justify-between py-2 border-b border-teal-900/50">
                  <span className="text-sm text-teal-700">Total Validated Records</span>
                  <span className="text-sm font-bold text-teal-300">{data.summary.totalRecords}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-teal-900/50">
                  <span className="text-sm text-teal-700">Privacy Compliance</span>
                  <span className="text-sm font-bold text-teal-300">k-Anonymity (5)</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-teal-700">Last Sync</span>
                  <span className="text-sm font-bold text-teal-300">{new Date(data.summary.lastUpdated).toLocaleTimeString()}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
