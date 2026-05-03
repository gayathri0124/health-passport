import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPin, validatePin } from "@/lib/pin";
import { createSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, dateOfBirth, nationality, bloodType, languagePreference, pin, unhcrNumber } = body;

  if (!name || !dateOfBirth || !nationality || !bloodType || !pin) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (!validatePin(pin)) {
    return NextResponse.json({ error: "PIN must be exactly 4 digits" }, { status: 400 });
  }

  // Validate UNHCR number format if provided (e.g. "100-23C00001" or "SYR-2019-00341")
  const cleanedUnhcr = unhcrNumber?.trim() || null;
  if (cleanedUnhcr) {
    const existing = await prisma.patient.findFirst({ where: { unhcrNumber: cleanedUnhcr } });
    if (existing) {
      return NextResponse.json(
        { error: "A passport already exists for this UNHCR number. Please log in instead." },
        { status: 409 }
      );
    }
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
      ...(cleanedUnhcr ? { unhcrNumber: cleanedUnhcr } : {}),
    },
  });

  const token = await createSession({ patientId: patient.id, name: patient.name });
  
  const response = NextResponse.json({ patientId: patient.id, name: patient.name }, { status: 201 });
  
  response.cookies.set("hp_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });

  return response;
}
