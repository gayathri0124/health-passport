import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/layout/BottomNav";
import { getRecordTypeIcon, getRecordTypeLabel } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const patient = await prisma.patient.findUnique({ where: { id: session.patientId } });
  if (!patient) redirect("/login");

  const [records, totalRecords] = await Promise.all([
    prisma.healthRecord.findMany({
      where: { patientId: session.patientId, isActive: true },
      orderBy: { dateRecorded: "desc" },
      take: 5,
    }),
    prisma.healthRecord.count({
      where: { patientId: session.patientId, isActive: true },
    }),
  ]);

  const allergies = records.filter((r) => r.type === "allergy");
  const lifeThreatening = allergies.filter((a) => a.severity === "life-threatening");

  return (
    <main className="min-h-screen pb-24 bg-gray-50">
      {/* Header */}
      <div className="bg-blue-900 text-white px-6 py-6">
        <p className="text-blue-300 text-sm">Welcome back,</p>
        <h1 className="text-2xl font-black">{patient.name}</h1>
        <div className="flex items-center gap-3 mt-3">
          <div className="bg-blue-800 rounded-xl px-4 py-2 text-center">
            <p className="text-blue-300 text-xs uppercase font-bold">Blood</p>
            <p className="text-2xl font-black">{patient.bloodType}</p>
          </div>
          <div className="bg-blue-800 rounded-xl px-4 py-2 text-center">
            <p className="text-blue-300 text-xs uppercase font-bold">Records</p>
            <p className="text-2xl font-black">{totalRecords}</p>
          </div>
          {lifeThreatening.length > 0 && (
            <div className="bg-red-600 rounded-xl px-4 py-2 text-center">
              <p className="text-red-200 text-xs uppercase font-bold">⚠️ Critical</p>
              <p className="text-2xl font-black">{lifeThreatening.length}</p>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-6 space-y-5">
        {/* Allergy Alert */}
        {lifeThreatening.length > 0 && (
          <div className="bg-red-50 border-2 border-red-400 rounded-2xl px-5 py-4">
            <p className="font-black text-red-800 text-sm uppercase tracking-wider mb-2">
              ⚠️ Life-Threatening Allergies
            </p>
            {lifeThreatening.map((a) => (
              <p key={a.id} className="text-red-900 font-bold text-base">• {a.title}</p>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/emergency">
            <Button className="w-full h-16 bg-red-600 hover:bg-red-700 rounded-2xl flex flex-col gap-1">
              <span className="text-xl">🆘</span>
              <span className="text-xs font-bold">Emergency Card</span>
            </Button>
          </Link>
          <Link href="/share">
            <Button className="w-full h-16 bg-blue-900 hover:bg-blue-800 rounded-2xl flex flex-col gap-1">
              <span className="text-xl">📱</span>
              <span className="text-xs font-bold">Share with Doctor</span>
            </Button>
          </Link>
        </div>

        {/* Your Passport ID */}
        <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4">
          <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-2">
            Your Passport ID
          </p>
          <p className="font-mono text-sm text-gray-700 break-all">{patient.id}</p>
          <p className="text-xs text-gray-400 mt-2">
            Save this ID — you need it to log in on a new device.
          </p>
        </div>

        {/* Recent Records */}
        {records.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-black text-gray-900">Recent Records</h2>
              <Link href="/records" className="text-sm text-blue-700 font-semibold">
                View all →
              </Link>
            </div>
            <div className="space-y-2">
              {records.map((r) => (
                <Link key={r.id} href={`/records/${r.id}`}>
                  <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3">
                    <span className="text-2xl">{getRecordTypeIcon(r.type)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">{r.title}</p>
                      <p className="text-xs text-gray-400">{getRecordTypeLabel(r.type)}</p>
                    </div>
                    {r.severity === "life-threatening" && (
                      <span className="text-xs bg-red-100 text-red-700 font-bold px-2 py-1 rounded-full border border-red-200">
                        Critical
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {records.length === 0 && (
          <div className="text-center py-10">
            <p className="text-4xl mb-3">📭</p>
            <p className="font-bold text-gray-700">No records yet</p>
            <p className="text-sm text-gray-400 mt-1">Add your allergies and medications</p>
            <Link href="/records/add" className="mt-4 inline-block">
              <Button className="bg-blue-900 font-bold">+ Add First Record</Button>
            </Link>
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  );
}
