import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

  const record = await prisma.healthRecord.create({
    data: {
      patientId: session.patientId,
      type,
      title,
      description,
      severity,
      dosage,
      frequency,
      vaccineName,
      vaccineDate: vaccineDate ? new Date(vaccineDate) : undefined,
      batchNumber,
      boosterDue: boosterDue ? new Date(boosterDue) : undefined,
      recordedBy,
      dateRecorded: new Date(dateRecorded),
    },
  });

  return NextResponse.json(record, { status: 201 });
}
