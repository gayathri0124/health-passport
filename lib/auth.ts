import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { SessionPayload } from "@/types";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "dev-secret-change-in-production"
);

import { ProviderRole } from "@/types";

export async function createSession(
  payload: { patientId?: string; providerId?: string; organizationId?: string; role?: ProviderRole; name: string }
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = cookies().get("hp_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    const session = payload as unknown as SessionPayload;
    // Basic verification check for providers if needed
    return session;
  } catch {
    return null;
  }
}

export function setSessionCookie(token: string): void {
  const isProd = process.env.NODE_ENV === "production";
  cookies().set("hp_session", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: "/",
  });
}

export function clearSessionCookie(): void {
  cookies().delete("hp_session");
}
