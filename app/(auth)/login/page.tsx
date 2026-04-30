"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PinInput } from "@/components/auth/PinInput";

export default function LoginPage() {
  const router = useRouter();
  const [patientId, setPatientId] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("hp_patient_id");
    if (saved) setPatientId(saved);
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId, pin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push("/dashboard");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed");
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="bg-blue-900 text-white px-6 py-5">
        <Link href="/" className="text-blue-300 text-xl mb-2 block">←</Link>
        <h1 className="text-2xl font-black">Open Your Passport</h1>
      </div>

      <div className="px-6 py-8 space-y-6 max-w-md mx-auto">
        <div className="space-y-2">
          <Label>Your Passport ID</Label>
          <Input
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="Paste your Passport ID"
            className="h-12 text-base font-mono"
          />
          <p className="text-xs text-gray-400">
            Your ID was shown after registration. It starts with &quot;c&quot;.
          </p>
        </div>

        <PinInput value={pin} onChange={setPin} label="Enter your 4-digit PIN" />

        {error && (
          <p className="text-red-600 text-sm font-semibold bg-red-50 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        <Button
          onClick={handleLogin}
          disabled={loading || pin.length !== 4 || !patientId}
          className="w-full h-14 text-lg font-bold bg-blue-900 hover:bg-blue-800 rounded-2xl"
        >
          {loading ? "Opening..." : "Open Passport"}
        </Button>

        <p className="text-center text-sm text-gray-500">
          New user?{" "}
          <Link href="/register" className="text-blue-700 font-bold">
            Create a passport
          </Link>
        </p>
      </div>
    </main>
  );
}
