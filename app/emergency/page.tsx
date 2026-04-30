import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmergencyCard } from "@/components/emergency/EmergencyCard";
import { BottomNav } from "@/components/layout/BottomNav";

export default async function EmergencyPage() {
  const session = await getSession();
  if (!session) redirect("/login");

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
    <main className="min-h-screen pb-24 bg-gray-50">
      <div className="bg-red-600 text-white px-6 py-5 flex items-center gap-4">
        <Link href="/dashboard" className="text-red-200 text-xl">←</Link>
        <div>
          <h1 className="text-2xl font-black">🆘 Emergency Card</h1>
          <p className="text-red-200 text-sm mt-0.5">
            Show this to any doctor or paramedic
          </p>
        </div>
      </div>

      <div className="px-4 py-6">
        <EmergencyCard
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
