import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { RecordType, Severity } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function calculateAge(dob: string): number {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

export function getRecordTypeIcon(type: RecordType | string): string {
  const icons: Record<string, string> = {
    allergy: "⚠️",
    medication: "💊",
    condition: "🏥",
    symptom: "🤒",
    vaccination: "💉",
    visit: "🩺",
  };
  return icons[type] ?? "📋";
}

export function getRecordTypeLabel(type: RecordType | string): string {
  const labels: Record<string, string> = {
    allergy: "Allergy",
    medication: "Medication",
    condition: "Condition",
    symptom: "Symptom",
    vaccination: "Vaccination",
    visit: "Visit",
  };
  return labels[type] ?? type;
}

export function getSeverityColor(severity: Severity | string): string {
  const colors: Record<string, string> = {
    "life-threatening": "bg-red-100 text-red-800 border-red-300",
    severe: "bg-orange-100 text-orange-800 border-orange-300",
    moderate: "bg-yellow-100 text-yellow-800 border-yellow-300",
    mild: "bg-green-100 text-green-700 border-green-300",
  };
  return colors[severity] ?? "bg-gray-100 text-gray-700 border-gray-300";
}

export function getSeverityColorDark(severity: Severity | string): string {
  const colors: Record<string, string> = {
    "life-threatening": "bg-red-950 text-red-300 border-red-800",
    severe: "bg-orange-950 text-orange-300 border-orange-800",
    moderate: "bg-yellow-950 text-yellow-200 border-yellow-800",
    mild: "bg-emerald-950 text-emerald-300 border-emerald-800",
  };
  return colors[severity] ?? "bg-slate-800 text-slate-300 border-slate-700";
}

export function getTypeBorderColor(type: RecordType | string): string {
  const colors: Record<string, string> = {
    allergy: "border-rose-500",
    medication: "border-emerald-500",
    condition: "border-amber-500",
    symptom: "border-orange-500",
    vaccination: "border-blue-500",
    visit: "border-slate-600",
  };
  return colors[type] ?? "border-slate-600";
}

export function getTypeGradientColor(type: RecordType | string): string {
  const colors: Record<string, string> = {
    allergy: "from-rose-500",
    medication: "from-emerald-500",
    condition: "from-amber-500",
    symptom: "from-orange-500",
    vaccination: "from-blue-500",
    visit: "from-slate-500",
  };
  return colors[type] ?? "from-slate-600";
}
