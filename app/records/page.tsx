import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BottomNav } from "@/components/layout/BottomNav";
import { formatDate, getRecordTypeLabel, getSeverityColorDark, getTypeBorderColor } from "@/lib/utils";
import { SourceBadge } from "@/components/records/SourceBadge";
import type { HealthRecord, Provider, Organization } from "@prisma/client";

type HealthRecordWithProvider = HealthRecord & { 
  provider: Provider | null; 
  organization: Organization | null;
  verifiedByProvider: (Provider & { organization: Organization }) | null;
};

function groupByMonth(records: HealthRecordWithProvider[]) {
  const groups: { label: string; records: HealthRecordWithProvider[] }[] = [];
  const seen = new Map<string, typeof records>();

  for (const record of records) {
    const label = new Date(record.dateRecorded).toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });
    if (!seen.has(label)) {
      const arr: typeof records = [];
      seen.set(label, arr);
      groups.push({ label, records: arr });
    }
    seen.get(label)!.push(record);
  }

  return groups;
}

export default async function RecordsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  if (session.providerId) {
    redirect("/provider/dashboard");
  }

  const records = await prisma.healthRecord.findMany({
    where: { patientId: session.patientId, isActive: true },
    orderBy: { dateRecorded: "desc" },
    include: { 
      provider: true,
      organization: true,
      verifiedByProvider: {
        include: { organization: true }
      }
    },
  }) as HealthRecordWithProvider[];

  const groups = groupByMonth(records);

  return (
    <main className="min-h-screen pb-20 md:pb-0 md:pl-60 bg-slate-950">

      {/* Page header */}
      <div className="bg-slate-950 border-b border-slate-800 px-5 sm:px-7 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-50 tracking-tight">Health Records</h1>
          <Link href="/records/add">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-400 hover:text-rose-300 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add record
            </span>
          </Link>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="max-w-5xl mx-auto flex flex-col items-center justify-center px-6 py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-5">
            <svg className="w-7 h-7 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-slate-300">No records yet</h2>
          <p className="text-slate-500 text-sm mt-1">Add allergies, medications, and your medical history</p>
          <Link href="/records/add" className="mt-5">
            <div className="bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors shadow-lg shadow-rose-500/25">
              Add a record
            </div>
          </Link>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto px-5 sm:px-7 py-6 space-y-8">
          {groups.map((group) => (
            <section key={group.label}>
              {/* Sticky month header */}
              <div className="sticky top-0 bg-slate-950 py-2 z-10 mb-3">
                <p className="text-xs text-slate-500 uppercase tracking-widest font-medium">
                  {group.label}
                </p>
              </div>

              {/* Records in this month */}
              <div className="space-y-2">
                {group.records.map((record) => (
                  <Link key={record.id} href={`/records/${record.id}`}>
                    <div className={`bg-gray-900 border border-slate-800 border-l-4 ${getTypeBorderColor(record.type)} rounded-2xl px-4 py-3.5 hover:border-slate-600 hover:bg-gray-800/80 transition-all duration-200`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-slate-50">{record.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5 capitalize">
                            {getRecordTypeLabel(record.type)}
                            {record.dosage ? ` · ${record.dosage}` : ""}
                            {record.frequency ? ` · ${record.frequency}` : ""}
                          </p>
                          <p className="text-xs text-slate-600 truncate mt-0.5">{record.description}</p>
                          {record.recordedBy && (
                            <p className="text-xs text-slate-600 mt-0.5">{record.recordedBy}</p>
                          )}
                        </div>
                        {record.severity && (
                          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border shrink-0 capitalize ${getSeverityColorDark(record.severity)}`}>
                            {record.severity}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-slate-700">
                          {formatDate(record.dateRecorded.toISOString())}
                        </p>
                        <SourceBadge 
                          source={record.source} 
                          confidence={record.confidence} 
                          provider={record.provider}
                          organization={record.organization}
                          verifiedByProvider={record.verifiedByProvider}
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <BottomNav />
    </main>
  );
}
