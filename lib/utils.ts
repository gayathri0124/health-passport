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
