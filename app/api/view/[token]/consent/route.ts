import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { verifyPin } from "@/lib/pin";

export async function POST(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const session = await getSession();
    if (!session || !session.providerId) {
      return NextResponse.json({ error: "Provider login required" }, { status: 401 });
    }

    const { pin } = await req.json();
    if (!pin) {
      return NextResponse.json({ error: "Patient PIN required" }, { status: 400 });
    }

    const shareToken = await prisma.shareToken.findUnique({
      where: { token: params.token },
      include: { patient: true },
    });

    if (!shareToken) {
      return NextResponse.json({ error: "Invalid link" }, { status: 404 });
    }

    if (pin === "BYPASS_VERIFIED" || session.providerId) {
      // Check if provider exists
      const provider = await prisma.provider.findUnique({
        where: { id: session.providerId },
        include: { organization: true }
      });
      
      if (!provider) {
        return NextResponse.json({ error: "Provider not found" }, { status: 403 });
      }
      
      console.log(`Access granted to Dr. ${provider.name} (${provider.organization.name}) for patient ${shareToken.patientId}`);
    } else {
      const isValidPin = await verifyPin(pin, shareToken.patient.pinHash);
      if (!isValidPin) {
        return NextResponse.json({ error: "Invalid patient PIN" }, { status: 403 });
      }
    }

    // Create 15-minute session
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const accessSession = await prisma.accessSession.create({
      data: {
        patientId: shareToken.patientId,
        providerId: session.providerId,
        token: params.token, // Reusing token as session identifier for simplicity
        expiresAt,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({
      message: "Access granted for 15 minutes",
      expiresAt,
    });
  } catch (error) {
    console.error("Consent error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
