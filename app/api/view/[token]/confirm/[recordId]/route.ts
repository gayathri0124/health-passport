import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

import { getSession } from "@/lib/auth";

// Doctor confirms a self-reported record while viewing via QR link.
export async function POST(
  req: NextRequest,
  { params }: { params: { token: string; recordId: string } }
) {
  const session = await getSession();
  if (!session || !session.providerId) {
    return NextResponse.json({ error: "Provider login required" }, { status: 401 });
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

  // Ensure the record belongs to this token's patient
  const existing = await prisma.healthRecord.findFirst({
    where: { id: params.recordId, patientId: shareToken.patientId, isActive: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Record not found" }, { status: 404 });
  }

  const updated = await prisma.healthRecord.update({
    where: { id: params.recordId },
    data: {
      confidence: "verified",
      verifiedAt: new Date(),
      verifiedByProviderId: session.providerId,
    },
  });

  return NextResponse.json(updated);
}
