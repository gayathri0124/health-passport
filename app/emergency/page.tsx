import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmergencyCard } from "@/components/emergency/EmergencyCard";
import { BottomNav } from "@/components/layout/BottomNav";

export default async function EmergencyPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  if (session.providerId) {
    redirect("/provider/dashboard");
  }

  const patient = await prisma.patient.findUnique({ where: { id: session.patientId } });
  if (!patient) redirect("/login");

  const records = await prisma.healthRecord.findMany({
    where: { patientId: session.patientId, isActive: true },
  });

  const criticalAllergies = records.filter(
    (r) => r.type === "allergy" && (r.severity === "life-threatening" || r.severity === "severe")
  );

  const criticalMedications = records.filter((r) => r.type === "medication");

  const emergencyLabels = {
    doNotGive: "DO NOT GIVE",
    criticalAllergy: "CRITICAL ALLERGY",
    bloodType: "BLOOD TYPE",
    currentMedications: "CURRENT MEDICATIONS",
  };

  return (
    <main className="min-h-screen pb-20 md:pb-8 md:pl-60 bg-slate-950 relative overflow-hidden">

      {/* Subtle red vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(239,68,68,0.08)_0%,_transparent_50%)] pointer-events-none" />

      {/* Page header */}
      <div className="relative bg-slate-950 border-b border-slate-800 px-5 sm:px-7 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <Link href="/dashboard" className="text-slate-500 hover:text-slate-300 transition-colors md:hidden">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </Link>
          <div className="flex items-center gap-2.5 flex-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
            <h1 className="text-lg font-semibold text-slate-50 tracking-tight">Emergency Card</h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500">
            <span>{criticalAllergies.length} critical {criticalAllergies.length === 1 ? "allergy" : "allergies"}</span>
            <span>·</span>
            <span>{criticalMedications.length} {criticalMedications.length === 1 ? "medication" : "medications"}</span>
          </div>
        </div>
      </div>

      <div className="relative max-w-5xl mx-auto px-5 sm:px-7 py-6">
        <EmergencyCard
          variant="app"
          patient={{
            name: patient.name,
            dateOfBirth: patient.dateOfBirth.toISOString(),
            bloodType: patient.bloodType,
            nationality: patient.nationality,
          }}
          criticalAllergies={criticalAllergies.map((r) => ({
            title: r.title,
            description: r.description,
          }))}
          criticalMedications={criticalMedications.map((r) => ({
            title: r.title,
            description: r.description,
            dosage: r.dosage ?? undefined,
            frequency: r.frequency ?? undefined,
          }))}
          emergencyLabels={emergencyLabels}
          showDownload={true}
        />
      </div>

      <BottomNav />
    </main>
  );
}
