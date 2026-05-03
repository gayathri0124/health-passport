import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BottomNav } from "@/components/layout/BottomNav";
import { formatDate, getRecordTypeLabel, getSeverityColorDark, getTypeGradientColor } from "@/lib/utils";
import { DeleteRecordButton } from "./DeleteRecordButton";
import { MedicationContinuityAssistant } from "@/components/medication/MedicationContinuityAssistant";
import { SourceBadge } from "@/components/records/SourceBadge";
import type { HealthRecord, Provider, Organization } from "@prisma/client";

export default async function RecordDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const record = await prisma.healthRecord.findFirst({
    where: { id: params.id, patientId: session.patientId, isActive: true },
    include: { 
      provider: true, 
      organization: true,
      verifiedByProvider: {
        include: { organization: true }
      }
    },
  }) as (HealthRecord & { 
    provider: Provider | null; 
    organization: Organization | null;
    verifiedByProvider: (Provider & { organization: Organization }) | null;
  }) | null;

  if (!record) notFound();

  const typeLabel = getRecordTypeLabel(record.type);

  return (
    <main className="min-h-screen pb-20 md:pb-8 md:pl-60 bg-slate-950">

      {/* Page header */}
      <div className="bg-slate-950 border-b border-slate-800 px-5 sm:px-7 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <Link href="/records" className="text-slate-500 hover:text-slate-300 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-rose-400 text-[11px] font-medium uppercase tracking-widest">{typeLabel}</p>
            <h1 className="text-lg font-semibold text-slate-50 tracking-tight truncate">{record.title}</h1>
            <div className="mt-2">
              <SourceBadge 
                source={record.source} 
                confidence={record.confidence} 
                provider={record.provider}
                organization={record.organization}
                verifiedByProvider={record.verifiedByProvider}
              />
            </div>
          </div>
          {record.severity && (
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full border shrink-0 ${getSeverityColorDark(record.severity)}`}>
              {record.severity}
            </span>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 sm:px-7 py-6 space-y-4">

        {/* Main card */}
        <div className="bg-gray-900 border border-slate-800 rounded-2xl shadow-lg shadow-black/30 overflow-hidden">
          {/* Type gradient strip */}
          <div className={`h-1 bg-gradient-to-r ${getTypeGradientColor(record.type)} to-transparent`} />

          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Description</p>
              <p className="text-slate-200 text-sm leading-relaxed">{record.description}</p>
            </div>

            {record.severity && (
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Severity</p>
                <span className={`inline-block text-xs font-medium px-3 py-1 rounded-full border capitalize ${getSeverityColorDark(record.severity)}`}>
                  {record.severity}
                </span>
              </div>
            )}

            {(record.dosage || record.frequency) && (
              <div className="grid grid-cols-2 gap-5">
                {record.dosage && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Dosage</p>
                    <p className="text-slate-200 text-sm font-medium">{record.dosage}</p>
                  </div>
                )}
                {record.frequency && (
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Frequency</p>
                    <p className="text-slate-200 text-sm font-medium">{record.frequency}</p>
                  </div>
                )}
              </div>
            )}

            {record.vaccineName && (
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Vaccine</p>
                <p className="text-slate-200 text-sm font-medium">{record.vaccineName}</p>
              </div>
            )}

            {record.batchNumber && (
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Batch Number</p>
                <p className="text-slate-400 font-mono text-sm">{record.batchNumber}</p>
              </div>
            )}

            {record.boosterDue && (
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Booster Due</p>
                <p className="text-slate-200 text-sm font-medium">{formatDate(record.boosterDue.toISOString())}</p>
              </div>
            )}
          </div>
        </div>

        {/* Meta card */}
        <div className="bg-gray-900 border border-slate-800 rounded-2xl shadow-lg shadow-black/30 p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Date Recorded</p>
              <p className="text-slate-200 text-sm font-medium">{formatDate(record.dateRecorded.toISOString())}</p>
            </div>
            {record.organization && (
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Organization</p>
                <p className="text-slate-200 text-sm font-medium">{record.organization.name}</p>
                {record.organization.isVerified && (
                  <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter">Verified Trust</span>
                )}
              </div>
            )}
            {record.recordedBy && (
              <div>
                <p className="text-[11px] font-medium text-slate-500 uppercase tracking-widest mb-1.5">Healthcare Provider</p>
                <p className="text-slate-200 text-sm font-medium">{record.recordedBy}</p>
              </div>
            )}
          </div>
        </div>

        {/* Medication Continuity Assistant — only for medication records */}
        {record.type === "medication" && (
          <MedicationContinuityAssistant
            medicationName={record.title}
            dosage={record.dosage ?? undefined}
          />
        )}

        {/* Delete */}
        <DeleteRecordButton id={record.id} />
      </div>

      <BottomNav />
    </main>
  );
}
