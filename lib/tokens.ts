import { randomBytes } from "crypto";

export function generateShareToken(): string {
  return randomBytes(24).toString("base64url");
}

export function buildShareUrl(token: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base}/view/${token}`;
}
