import { EmergencyCard } from "@/components/emergency/EmergencyCard";
import { formatDate, getRecordTypeIcon, getRecordTypeLabel, getSeverityColor } from "@/lib/utils";
import type { Language } from "@/types";

export default async function ProviderViewPage({
  params,
  searchParams,
}: {
  params: { token: string };
  searchParams: { lang?: string };
}) {
  const targetLang = (searchParams.lang as Language) ?? "en";

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const res = await fetch(
    `${baseUrl}/api/view/${params.token}?lang=${targetLang}`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    const data = await res.json();
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h1 className="text-xl font-black text-gray-900">Link Unavailable</h1>
        <p className="text-gray-500 mt-2 text-sm">{data.error}</p>
      </main>
    );
  }

  const { patient, records, emergencyLabels, shareToken } = await res.json();

  const byType: Record<string, typeof records> = {};
  for (const r of records) {
    if (!byType[r.type]) byType[r.type] = [];
    byType[r.type].push(r);
  }

  const criticalAllergies = (byType["allergy"] ?? []).filter(
    (a: { severity: string }) => a.severity === "life-threatening" || a.severity === "severe"
  );

  const criticalMedications = (byType["medication"] ?? []).map((m: { title: string; dosage?: string; frequency?: string }) => ({
    title: m.title,
    dosage: m.dosage,
    frequency: m.frequency,
  }));

  return (
    <main className="min-h-screen pb-10 bg-gray-50">
      {/* Provider header */}
      <div className="bg-blue-900 text-white px-6 py-5">
        <p className="text-blue-300 text-xs uppercase font-bold tracking-widest">
          Health Passport — Provider View
        </p>
        <h1 className="text-2xl font-black mt-1">{patient.name}</h1>
        <p className="text-blue-300 text-sm mt-1">
          {patient.nationality} • DOB: {formatDate(patient.dateOfBirth)}
        </p>
        <p className="text-xs text-blue-400 mt-2">
          {shareToken.maxViews - shareToken.viewCount} views remaining • Expires {formatDate(shareToken.expiresAt)}
        </p>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Emergency card always first */}
        <EmergencyCard
          patient={{ ...patient, dateOfBirth: patient.dateOfBirth }}
          criticalAllergies={criticalAllergies}
          criticalMedications={criticalMedications}
          emergencyLabels={emergencyLabels}
          showDownload={false}
        />

        {/* All record sections */}
        {["allergy", "medication", "condition", "vaccination", "visit"].map((type) => {
          const typeRecords = byType[type];
          if (!typeRecords || typeRecords.length === 0) return null;
          return (
            <section key={type}>
              <h2 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-3">
                {getRecordTypeIcon(type)} {getRecordTypeLabel(type)}s
              </h2>
              <div className="space-y-3">
                {typeRecords.map((r: {
                  id: string;
                  title: string;
                  severity?: string;
                  description: string;
                  dosage?: string;
                  frequency?: string;
                  batchNumber?: string;
                  dateRecorded: string;
                  recordedBy?: string;
                }) => (
                  <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <span className="font-bold text-gray-900">{r.title}</span>
                      {r.severity && (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getSeverityColor(r.severity)}`}>
                          {r.severity}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{r.description}</p>
                    {(r.dosage || r.frequency) && (
                      <p className="text-sm font-semibold text-blue-700">
                        {r.dosage}{r.frequency ? ` — ${r.frequency}` : ""}
                      </p>
                    )}
                    {r.batchNumber && (
                      <p className="text-xs text-gray-400 font-mono">Batch: {r.batchNumber}</p>
                    )}
                    <p className="text-xs text-gray-400">
                      {formatDate(r.dateRecorded)}
                      {r.recordedBy ? ` • ${r.recordedBy}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        <div className="bg-gray-100 rounded-xl p-4 text-center">
          <p className="text-xs text-gray-400">
            Records shared voluntarily via Health Passport.
            <br />Patient owns this data. healthpassport.app
          </p>
        </div>
      </div>
    </main>
  );
}
