import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import type { RecordType } from "@/types";

const ALLOWED_TYPES: RecordType[] = [
  "allergy",
  "medication",
  "condition",
  "symptom",
  "vaccination",
  "visit",
];

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const records = await prisma.healthRecord.findMany({
    where: { patientId: session.patientId, isActive: true },
    orderBy: { dateRecorded: "desc" },
  });

  return NextResponse.json(records);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { type, title, description, severity, dosage, frequency,
          vaccineName, vaccineDate, batchNumber, boosterDue,
          recordedBy, dateRecorded } = body;

  if (!type || !title || !description || !dateRecorded) {
    return NextResponse.json({ error: "type, title, description, dateRecorded required" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(type)) {
    return NextResponse.json({ error: "Invalid record type" }, { status: 400 });
  }

  try {
    const isProvider = !!session.providerId;
    
    const record = await prisma.healthRecord.create({
      data: {
        patientId: session.patientId!, // Assuming for now only patients call this for self-reporting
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
        recordedBy: isProvider ? session.name : (recordedBy || undefined),
        providerId: session.providerId || undefined,
        dateRecorded: new Date(dateRecorded),
        // If added by provider, it's verified
        source: isProvider ? "provider" : "self_reported",
        confidence: isProvider ? "verified" : "unverified",
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Failed to create health record:", error);
    return NextResponse.json(
      { error: "Failed to create health record" },
      { status: 500 }
    );
  }
}
