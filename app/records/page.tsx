import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/layout/BottomNav";
import { formatDate, getRecordTypeIcon, getRecordTypeLabel, getSeverityColor } from "@/lib/utils";

const RECORD_TYPES = ["allergy", "medication", "condition", "vaccination", "visit"] as const;

export default async function RecordsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const records = await prisma.healthRecord.findMany({
    where: { patientId: session.patientId, isActive: true },
    orderBy: { dateRecorded: "desc" },
  });

  const byType: Record<string, typeof records> = {};
  for (const rt of RECORD_TYPES) {
    byType[rt] = records.filter((r) => r.type === rt);
  }

  return (
    <main className="min-h-screen pb-24">
      <div className="bg-blue-900 text-white px-6 py-5 flex items-center gap-4">
        <Link href="/dashboard" className="text-blue-300 text-xl">←</Link>
        <h1 className="text-xl font-black flex-1">📋 Health Records</h1>
        <Link href="/records/add">
          <Button size="sm" variant="secondary" className="font-bold">
            + Add
          </Button>
        </Link>
      </div>

      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <div className="text-6xl mb-4">📭</div>
          <h2 className="text-xl font-bold text-gray-900">No records yet</h2>
          <p className="text-gray-500 text-sm mt-2">
            Add your allergies, medications, and medical history
          </p>
          <Link href="/records/add" className="mt-6">
            <Button className="bg-blue-900 h-12 font-bold">+ Add First Record</Button>
          </Link>
        </div>
      ) : (
        <div className="px-4 py-4 space-y-6">
          {RECORD_TYPES.map((type) => {
            if (byType[type].length === 0) return null;
            return (
              <section key={type}>
                <h2 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-2">
                  <span>{getRecordTypeIcon(type)}</span>
                  <span>{getRecordTypeLabel(type)}s</span>
                  <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">
                    {byType[type].length}
                  </span>
                </h2>
                <div className="space-y-2">
                  {byType[type].map((record) => (
                    <Link key={record.id} href={`/records/${record.id}`}>
                      <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-blue-300 transition-colors flex items-start gap-3">
                        <span className="text-2xl mt-0.5">{getRecordTypeIcon(type)}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-gray-900">{record.title}</span>
                            {record.severity && (
                              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getSeverityColor(record.severity)}`}>
                                {record.severity}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 truncate mt-0.5">{record.description}</p>
                          {record.dosage && (
                            <p className="text-xs text-blue-600 font-medium mt-0.5">
                              {record.dosage} {record.frequency}
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            {formatDate(record.dateRecorded.toISOString())}
                            {record.recordedBy ? ` • ${record.recordedBy}` : ""}
                          </p>
                        </div>
                        <span className="text-gray-300 text-xl">›</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <BottomNav />
    </main>
  );
}
