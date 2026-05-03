import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateShareToken, buildShareUrl } from "@/lib/tokens";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.patientId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const maxViews = body.maxViews ?? 10;

  const token = generateShareToken();
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

  await prisma.shareToken.create({
    data: {
      patientId: session.patientId,
      token,
      expiresAt,
      maxViews,
    },
  });

  return NextResponse.json({ token, url: buildShareUrl(token), expiresAt });
}
