import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPin } from "@/lib/pin";
import { createSession, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { patientId, pin } = body;

  if (!patientId || !pin) {
    return NextResponse.json({ error: "Patient ID and PIN required" }, { status: 400 });
  }

  const patient = await prisma.patient.findUnique({ where: { id: patientId } });

  if (!patient) {
    return NextResponse.json({ error: "Invalid ID or PIN" }, { status: 401 });
  }

  const valid = await verifyPin(pin, patient.pinHash);
  if (!valid) {
    return NextResponse.json({ error: "Invalid ID or PIN" }, { status: 401 });
  }

  const token = await createSession(patient.id, patient.name);
  setSessionCookie(token);

  return NextResponse.json({ patientId: patient.id, name: patient.name });
}
