import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { hashPin } from "@/lib/pin";

export async function GET() {
  const session = await getSession();
  console.log("Staff GET session:", { 
    exists: !!session, 
    role: session?.role, 
    orgId: session?.organizationId 
  });
  
  if (!session || session.role !== "ORG_ADMIN" || !session.organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const staff = await prisma.provider.findMany({
    where: { organizationId: session.organizationId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(staff);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ORG_ADMIN" || !session.organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, email, password, role } = await req.json();

    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });
    if (!password) return NextResponse.json({ error: "Password is required" }, { status: 400 });

    const existing = await prisma.provider.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }

    const passwordHash = await hashPin(password);

    const provider = await prisma.provider.create({
      data: {
        name,
        email,
        passwordHash,
        organizationId: session.organizationId,
        role: role || "STAFF",
      },
    });

    return NextResponse.json({ id: provider.id, name: provider.name }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
