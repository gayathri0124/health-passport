import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BottomNav } from "@/components/layout/BottomNav";
import { formatDate, getTypeBorderColor } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  if (session.providerId) {
    redirect("/provider/dashboard");
  }

  const patient = await prisma.patient.findUnique({ where: { id: session.patientId } });
  if (!patient) redirect("/login");

  const [records, totalRecords] = await Promise.all([
    prisma.healthRecord.findMany({
      where: { patientId: session.patientId, isActive: true },
      orderBy: { dateRecorded: "desc" },
      take: 8,
    }),
    prisma.healthRecord.count({
      where: { patientId: session.patientId, isActive: true },
    }),
  ]);

  const lifeThreatening = records.filter(
    (r) => r.type === "allergy" && r.severity === "life-threatening"
  );

  return (
    <main className="min-h-screen pb-20 md:pb-0 md:pl-60 bg-slate-950">

      {/* Patient hero strip */}
      <div className="relative overflow-hidden bg-gradient-to-br from-rose-950/40 via-gray-900 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(244,63,94,0.15)_0%,_transparent_50%)] pointer-events-none" />
        <div className="relative px-5 sm:px-7 py-8 max-w-5xl mx-auto">
          <p className="text-rose-400 text-xs font-medium uppercase tracking-widest mb-1">
            {patient.nationality}
          </p>
          <h1 className="text-3xl font-light text-slate-50 tracking-tight">{patient.name}</h1>
        </div>
      </div>

      {/* Bento grid */}
      <div className="max-w-5xl mx-auto px-5 sm:px-7 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          {/* Blood Type */}
          <div className="bg-gray-900 border border-slate-800 rounded-2xl p-5 shadow-lg shadow-black/30">
            <p className="text-slate-500 text-xs font-medium uppercase tracking-widest mb-3">Blood Type</p>
            <p className="text-5xl font-bold text-rose-400 leading-none">{patient.bloodType}</p>
          </div>

          {/* Records Count */}
          <div className="bg-gray-900 border border-slate-800 rounded-2xl p-5 shadow-lg shadow-black/30">
            <p className="text-slate-500 text-xs font-medium uppercase tracking-widest mb-3">Records</p>
            <p className="text-5xl font-bold text-slate-50 leading-none">{totalRecords}</p>
          </div>

          {/* Critical Allergy — col-span-2 */}
          <div className="col-span-2 bg-red-950 border border-red-900/60 rounded-2xl p-5 shadow-lg shadow-black/30">
            {lifeThreatening.length > 0 ? (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                  <p className="text-red-400 text-xs font-semibold uppercase tracking-widest">Critical Allergy</p>
                </div>
                {lifeThreatening.slice(0, 2).map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 mb-1.5 last:mb-0">
                    <p className="text-slate-50 font-semibold text-base">{a.title}</p>
                    <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">DO NOT GIVE</span>
                  </div>
                ))}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-700 shrink-0" />
                <p className="text-slate-500 text-sm">No critical allergies on record</p>
              </div>
            )}
          </div>

          {/* Emergency Card CTA */}
          <Link href="/emergency" className="col-span-1">
            <div className="bg-gradient-to-br from-rose-500 to-rose-700 rounded-2xl p-5 text-white shadow-lg shadow-rose-500/25 hover:from-rose-400 hover:to-rose-600 transition-all duration-200 h-full flex flex-col justify-between cursor-pointer">
              <svg className="w-6 h-6 opacity-90" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              <div className="mt-3">
                <p className="font-semibold text-sm leading-tight">Emergency card</p>
                <p className="text-rose-200 text-xs mt-0.5">Show to any provider</p>
              </div>
            </div>
          </Link>

          {/* Share via QR */}
          <Link href="/share" className="col-span-1">
            <div className="bg-gray-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-600 hover:bg-gray-800/80 transition-all duration-200 h-full flex flex-col justify-between cursor-pointer shadow-lg shadow-black/30">
              <svg className="w-6 h-6 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
              </svg>
              <div className="mt-3">
                <p className="font-semibold text-sm text-slate-50 leading-tight">Share via QR</p>
                <p className="text-slate-400 text-xs mt-0.5">6 languages</p>
              </div>
            </div>
          </Link>

          {/* Passport ID + UNHCR — col-span-2 */}
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg shadow-black/30 space-y-3">
            <div>
              <p className="text-slate-500 text-[11px] font-medium uppercase tracking-widest mb-1.5">Passport ID</p>
              <p className="font-mono text-xs text-slate-400 break-all leading-relaxed">{patient.id}</p>
              <p className="text-xs text-slate-600 mt-1">Save this to log in on another device.</p>
            </div>
            {patient.unhcrNumber && (
              <div className="border-t border-slate-800 pt-3">
                <p className="text-slate-500 text-[11px] font-medium uppercase tracking-widest mb-1.5">UNHCR Case No.</p>
                <p className="font-mono text-sm text-slate-300">{patient.unhcrNumber}</p>
              </div>
            )}
          </div>

          {/* Recent Records — full width */}
          <div className="col-span-2 md:col-span-4">
            {records.length > 0 ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-slate-300">Recent records</p>
                  <Link href="/records" className="text-xs text-rose-400 font-medium hover:text-rose-300 transition-colors">
                    View all
                  </Link>
                </div>
                <div className="space-y-1.5">
                  {records.map((r) => (
                    <Link key={r.id} href={`/records/${r.id}`}>
                      <div className={`bg-gray-900 border border-slate-800 border-l-4 ${getTypeBorderColor(r.type)} rounded-xl px-4 py-3 flex items-center justify-between hover:border-slate-600 hover:bg-gray-800 transition-all duration-200`}>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-slate-50 truncate">{r.title}</p>
                          <p className="text-xs text-slate-500 capitalize mt-0.5">
                            {r.type} · {formatDate(r.dateRecorded.toISOString())}
                          </p>
                        </div>
                        {r.severity === "life-threatening" && (
                          <span className="text-xs bg-red-950 text-red-400 font-medium px-2 py-0.5 rounded-full border border-red-900 shrink-0 ml-3">
                            Critical
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-gray-900 border border-slate-800 rounded-2xl px-4 py-12 text-center shadow-lg shadow-black/30">
                <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <p className="font-semibold text-slate-300">No records yet</p>
                <p className="text-sm text-slate-500 mt-1">Start by adding an allergy or medication</p>
                <Link href="/records/add" className="mt-4 inline-block">
                  <div className="bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-5 py-2 rounded-xl transition-colors shadow-lg shadow-rose-500/25">
                    Add a record
                  </div>
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>

      <BottomNav />
    </main>
  );
}
