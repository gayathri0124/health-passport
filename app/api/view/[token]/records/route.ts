import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { loadActiveRecordsTranslated } from "@/lib/patientRecordsTranslated";
import { translateEmergencyLabels } from "@/lib/translate";
import { getSession } from "@/lib/auth";
import type { RecordType, Language } from "@/types";

const ALLOWED_TYPES: RecordType[] = [
  "allergy",
  "medication",
  "condition",
  "symptom",
  "vaccination",
  "visit",
];

// Refresh record list without incrementing share token viewCount (used after POST add).
export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  const session = await getSession();

  const shareToken = await prisma.shareToken.findUnique({
    where: { token: params.token },
  });

  if (!shareToken) {
    return NextResponse.json({ error: "Invalid link" }, { status: 404 });
  }

  // If doctor is accessing, verify consent
  if (session?.providerId) {
    const accessSession = await prisma.accessSession.findFirst({
      where: {
        token: params.token,
        providerId: session.providerId,
        status: "ACTIVE",
        expiresAt: { gt: new Date() },
      }
    });
    if (!accessSession) {
      return NextResponse.json({ error: "Consent session required" }, { status: 403 });
    }
  }

  if (new Date() > shareToken.expiresAt) {
    return NextResponse.json({ error: "This link has expired" }, { status: 410 });
  }

  const VALID_LANGS: Language[] = ["en", "ar", "fr", "es", "uk", "sw"];
  const rawLang = req.nextUrl.searchParams.get("lang");
  const targetLang: Language = VALID_LANGS.includes(rawLang as Language) ? (rawLang as Language) : "en";

  const [records, emergencyLabels] = await Promise.all([
    loadActiveRecordsTranslated(shareToken.patientId, targetLang),
    translateEmergencyLabels(targetLang),
  ]);
  return NextResponse.json({ records, emergencyLabels });
}

// Public endpoint — provider adds a record via QR share link.
// Token validity is re-checked but viewCount is NOT incremented (adding ≠ viewing).
export async function POST(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  const session = await getSession();
  if (!session || !session.providerId) {
    return NextResponse.json({ error: "Provider login required" }, { status: 401 });
  }

  const provider = await prisma.provider.findUnique({
    where: { id: session.providerId },
    include: { organization: true },
  });

  if (!provider || !provider.organization.isVerified) {
    // Only staff of verified organizations can add records
    return NextResponse.json({ error: "Verified organization membership required" }, { status: 403 });
  }

  const shareToken = await prisma.shareToken.findUnique({
    where: { token: params.token },
  });

  if (!shareToken) {
    return NextResponse.json({ error: "Invalid link" }, { status: 404 });
  }
  if (new Date() > shareToken.expiresAt) {
    return NextResponse.json({ error: "This link has expired" }, { status: 410 });
  }

  const body = await req.json();
  console.log("Adding record via QR. Body:", body);
  const {
    type, title, description, severity, dosage, frequency,
    vaccineName, vaccineDate, batchNumber, boosterDue,
    dateRecorded,
  } = body;

  // clinicName and providerName are now taken from the verified provider session
  if (!type || !title || !description || !dateRecorded) {
    return NextResponse.json(
      { error: "type, title, description, dateRecorded required" },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.includes(type)) {
    return NextResponse.json({ error: "Invalid record type" }, { status: 400 });
  }

  try {
    const record = await prisma.healthRecord.create({
      data: {
        patientId: shareToken.patientId,
        type,
        title,
        description,
        severity: severity || undefined,
        dosage: dosage || undefined,
        frequency: frequency || undefined,
        vaccineName: vaccineName || undefined,
        vaccineDate: vaccineDate ? new Date(vaccineDate) : undefined,
        batchNumber: batchNumber || undefined,
        boosterDue: boosterDue ? new Date(boosterDue) : undefined,
        recordedBy: provider.name,
        providerId: provider.id,
        organizationId: provider.organizationId,
        dateRecorded: new Date(dateRecorded),
        source: "provider",
        confidence: "verified",
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Failed to create health record via provider:", error);
    return NextResponse.json(
      { error: "Failed to create health record" },
      { status: 500 }
    );
  }
}
