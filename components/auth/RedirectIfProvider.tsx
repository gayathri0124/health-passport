"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function RedirectIfProvider() {
  const router = useRouter();

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const session = await res.json();
          if (session.providerId) {
            router.replace("/provider/dashboard");
          }
        }
      } catch (e) {
        // ignore
      }
    };
    check();
  }, [router]);

  return null;
}

export function RedirectIfPatient() {
  const router = useRouter();

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const session = await res.json();
          if (session.patientId) {
            router.replace("/dashboard");
          }
        }
      } catch (e) {
        // ignore
      }
    };
    check();
  }, [router]);

  return null;
}
