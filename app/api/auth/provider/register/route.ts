import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPin } from "@/lib/pin";
import { createSession, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, organizationName, orgType } = body;

    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });
    if (!password) return NextResponse.json({ error: "Password is required" }, { status: 400 });
    if (!organizationName) return NextResponse.json({ error: "Organization name is required" }, { status: 400 });
    if (!orgType) return NextResponse.json({ error: "Organization type is required" }, { status: 400 });

    const existing = await prisma.provider.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    const passwordHash = await hashPin(password);

    // Create Organization and the ORG_ADMIN staff member in one transaction
    const result = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: organizationName,
          type: orgType,
          isVerified: true, // Auto-verified for this NGO-led trust model
          verifiedAt: new Date(),
        },
      });

      const provider = await tx.provider.create({
        data: {
          name,
          email,
          passwordHash,
          organizationId: org.id,
          role: "ORG_ADMIN",
        },
      });

      return { provider, org };
    });

    const token = await createSession({
      providerId: result.provider.id,
      organizationId: result.org.id,
      name: result.provider.name,
      role: "ORG_ADMIN",
    });

    const response = NextResponse.json(
      {
        id: result.provider.id,
        name: result.provider.name,
        organization: result.org.name,
        role: result.provider.role,
      },
      { status: 201 }
    );

    response.cookies.set("hp_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Provider registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
