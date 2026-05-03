import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPin } from "@/lib/pin";
import { createSession, setSessionCookie } from "@/lib/auth";
import { ProviderRole } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;
    console.log("Provider login attempt:", { email });

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password required" },
        { status: 400 }
      );
    }

    const provider = await prisma.provider.findUnique({ 
      where: { email },
      include: { organization: true }
    });

    console.log("Found provider:", provider?.email, "Org:", provider?.organization?.name, "Role:", provider?.role);

    if (!provider) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const valid = await verifyPin(password, provider.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = await createSession({
      providerId: provider.id,
      organizationId: provider.organizationId,
      name: provider.name,
      role: provider.role as ProviderRole,
    });
    
    const response = NextResponse.json({
      id: provider.id,
      name: provider.name,
      organization: provider.organization.name,
      orgIsVerified: provider.organization.isVerified,
      role: provider.role,
    });

    response.cookies.set("hp_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Provider login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
