import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPin, validatePin } from "@/lib/pin";
import { createSession, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, dateOfBirth, nationality, bloodType, languagePreference, pin } = body;

  if (!name || !dateOfBirth || !nationality || !bloodType || !pin) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (!validatePin(pin)) {
    return NextResponse.json({ error: "PIN must be exactly 4 digits" }, { status: 400 });
  }

  const pinHash = await hashPin(pin);

  const patient = await prisma.patient.create({
    data: {
      name,
      dateOfBirth: new Date(dateOfBirth),
      nationality,
      bloodType,
      languagePreference: languagePreference ?? "en",
      pinHash,
    },
  });

  const token = await createSession(patient.id, patient.name);
  setSessionCookie(token);

  return NextResponse.json({ patientId: patient.id, name: patient.name }, { status: 201 });
}
