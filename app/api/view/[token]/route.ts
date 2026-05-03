import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { loadActiveRecordsTranslated } from "@/lib/patientRecordsTranslated";
import { translateEmergencyLabels } from "@/lib/translate";
import type { Language } from "@/types";

import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  const session = await getSession();
  
  const shareToken = await prisma.shareToken.findUnique({
    where: { token: params.token },
    include: { patient: true },
  });

  if (!shareToken) return NextResponse.json({ error: "Invalid or expired link" }, { status: 404 });

  // If provider is accessing, check for active consent session
  let hasConsent = false;
  if (session?.providerId) {
    const accessSession = await prisma.accessSession.findFirst({
      where: {
        token: params.token,
        providerId: session.providerId,
        status: "ACTIVE",
        expiresAt: { gt: new Date() },
      }
    });
    hasConsent = !!accessSession;
  }

  if (new Date() > shareToken.expiresAt) {
    return NextResponse.json({ error: "This link has expired" }, { status: 410 });
  }

  // Atomic increment — only update if under the limit
  const updated = await prisma.shareToken.updateMany({
    where: {
      token: params.token,
      viewCount: { lt: shareToken.maxViews },
    },
    data: { viewCount: { increment: 1 } },
  });

  if (updated.count === 0) {
    return NextResponse.json({ error: "This link has reached its maximum number of views" }, { status: 410 });
  }

  const VALID_LANGS: Language[] = ["en", "ar", "fr", "es", "uk", "sw"];
  const rawLang = req.nextUrl.searchParams.get("lang");
  const targetLang: Language = VALID_LANGS.includes(rawLang as Language) ? (rawLang as Language) : "en";

  const translatedRecords = await loadActiveRecordsTranslated(shareToken.patientId, targetLang);

  const emergencyLabels = await translateEmergencyLabels(targetLang);

  return NextResponse.json({
    patient: {
      name: shareToken.patient.name,
      dateOfBirth: shareToken.patient.dateOfBirth,
      nationality: shareToken.patient.nationality,
      bloodType: shareToken.patient.bloodType,
    },
    records: translatedRecords,
    emergencyLabels,
    shareToken: {
      expiresAt: shareToken.expiresAt,
      viewCount: shareToken.viewCount + 1,
      maxViews: shareToken.maxViews,
    },
    hasConsent,
    sessionRole: session?.role || null,
  });
}
