"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";

interface EmergencyCardProps {
  patient: {
    name: string;
    dateOfBirth: string;
    bloodType: string;
    nationality: string;
  };
  criticalAllergies: { title: string; description: string }[];
  criticalMedications: { title: string; dosage?: string; frequency?: string }[];
  emergencyLabels: {
    doNotGive: string;
    criticalAllergy: string;
    bloodType: string;
    currentMedications: string;
  };
  showDownload?: boolean;
}

export function EmergencyCard({
  patient,
  criticalAllergies,
  criticalMedications,
  emergencyLabels,
  showDownload = false,
}: EmergencyCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    const { default: html2canvas } = await import("html2canvas");
    const canvas = await html2canvas(cardRef.current, { scale: 2, useCORS: true });
    const link = document.createElement("a");
    link.download = `health-passport-emergency-${patient.name.replace(/\s/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const ageYears = Math.floor(
    (Date.now() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
  );

  return (
    <div className="space-y-3">
      <div
        ref={cardRef}
        className="bg-white border-4 border-red-600 rounded-2xl overflow-hidden shadow-lg"
      >
        {/* Header */}
        <div className="bg-red-600 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-red-200 text-xs font-bold uppercase tracking-widest">
              🚨 Emergency Medical Card
            </p>
            <p className="text-xl font-black mt-1">{patient.name}</p>
            <p className="text-red-200 text-sm">
              {patient.nationality} • {ageYears} years old
            </p>
          </div>
          <div className="text-center bg-white text-red-600 rounded-xl px-4 py-3">
            <p className="text-xs font-bold uppercase">{emergencyLabels.bloodType}</p>
            <p className="text-4xl font-black leading-none mt-1">{patient.bloodType}</p>
          </div>
        </div>

        {/* Critical Allergies */}
        {criticalAllergies.length > 0 && (
          <div className="border-b-2 border-red-200 px-5 py-4 bg-red-50">
            <p className="text-red-700 text-xs font-black uppercase tracking-widest mb-2">
              ⚠️ {emergencyLabels.criticalAllergy}
            </p>
            {criticalAllergies.map((a, i) => (
              <div key={i} className="mb-3 last:mb-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xl font-black text-red-900">{a.title}</span>
                  <span className="bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full">
                    {emergencyLabels.doNotGive}
                  </span>
                </div>
                <p className="text-sm text-red-800 mt-1">{a.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* Current Medications */}
        {criticalMedications.length > 0 && (
          <div className="px-5 py-4">
            <p className="text-gray-600 text-xs font-black uppercase tracking-widest mb-2">
              💊 {emergencyLabels.currentMedications}
            </p>
            <div className="space-y-1">
              {criticalMedications.map((m, i) => (
                <p key={i} className="text-base font-bold text-gray-900">
                  {m.title}
                  {m.dosage && (
                    <span className="text-sm font-normal text-gray-600">
                      {" "}— {m.dosage}
                      {m.frequency ? ` ${m.frequency}` : ""}
                    </span>
                  )}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="bg-gray-100 px-5 py-2 text-center">
          <p className="text-xs text-gray-400 font-semibold">Health Passport • healthpassport.app</p>
        </div>
      </div>

      {showDownload && (
        <Button
          onClick={handleDownload}
          variant="outline"
          className="w-full h-12 font-bold border-2 border-red-200 text-red-700 hover:bg-red-50"
        >
          📥 Save Emergency Card as Image
        </Button>
      )}
    </div>
  );
}
