export type RecordType =
  | "allergy"
  | "medication"
  | "condition"
  | "symptom"
  | "vaccination"
  | "visit";
export type Severity = "mild" | "moderate" | "severe" | "life-threatening";
export type Language = "en" | "ar" | "fr" | "es" | "uk" | "sw";

export type ProviderRole = "ORG_ADMIN" | "STAFF" | "EMERGENCY";

export interface SessionPayload {
  patientId?: string;
  providerId?: string;
  organizationId?: string;
  role?: ProviderRole;
  name: string;
  iat: number;
  exp: number;
}

export interface PatientData {
  id: string;
  name: string;
  dateOfBirth: string;
  nationality: string;
  bloodType: string;
  languagePreference: Language;
}

export interface HealthRecordData {
  id: string;
  type: RecordType;
  title: string;
  description: string;
  severity?: Severity;
  dosage?: string;
  frequency?: string;
  vaccineName?: string;
  vaccineDate?: string;
  batchNumber?: string;
  boosterDue?: string;
  recordedBy?: string;
  dateRecorded: string;
}

export const LANGUAGES: { code: Language; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية" },
  { code: "fr", label: "French", nativeLabel: "Français" },
  { code: "es", label: "Spanish", nativeLabel: "Español" },
  { code: "uk", label: "Ukrainian", nativeLabel: "Українська" },
  { code: "sw", label: "Swahili", nativeLabel: "Kiswahili" },
];

export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"];
