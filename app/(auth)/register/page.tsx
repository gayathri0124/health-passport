"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PinInput } from "@/components/auth/PinInput";
import { LANGUAGES, BLOOD_TYPES } from "@/types";

type Step = 1 | 2 | 3;

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    dateOfBirth: "",
    nationality: "",
    bloodType: "Unknown",
    languagePreference: "en",
    pin: "",
    pinConfirm: "",
  });

  const set = (key: keyof typeof form, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (form.pin !== form.pinConfirm) {
      setError("PINs do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          dateOfBirth: form.dateOfBirth,
          nationality: form.nationality,
          bloodType: form.bloodType,
          languagePreference: form.languagePreference,
          pin: form.pin,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Save patient ID to localStorage for login convenience
      localStorage.setItem("hp_patient_id", data.patientId);
      router.push("/dashboard");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-900 text-white px-6 py-5">
        <p className="text-blue-300 text-xs uppercase font-bold tracking-widest">
          Step {step} of 3
        </p>
        <h1 className="text-2xl font-black mt-1">
          {step === 1 ? "Personal Information" : step === 2 ? "Medical Profile" : "Set Your PIN"}
        </h1>
        <div className="flex gap-2 mt-3">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full ${s <= step ? "bg-white" : "bg-blue-700"}`}
            />
          ))}
        </div>
      </div>

      <div className="px-6 py-8 space-y-5 max-w-md mx-auto">
        {step === 1 && (
          <>
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="As shown on any ID document"
                className="h-12 text-base"
              />
            </div>
            <div className="space-y-2">
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => set("dateOfBirth", e.target.value)}
                className="h-12 text-base"
              />
            </div>
            <div className="space-y-2">
              <Label>Nationality / Country of Origin</Label>
              <Input
                value={form.nationality}
                onChange={(e) => set("nationality", e.target.value)}
                placeholder="e.g. Syrian, Afghan, Ukrainian"
                className="h-12 text-base"
              />
            </div>
            <div className="space-y-2">
              <Label>Preferred Language</Label>
              <select
                value={form.languagePreference}
                onChange={(e) => set("languagePreference", e.target.value)}
                className="w-full h-12 border border-gray-300 rounded-lg px-3 text-base bg-white"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} — {l.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-2">
              <Label>Blood Type</Label>
              <select
                value={form.bloodType}
                onChange={(e) => set("bloodType", e.target.value)}
                className="w-full h-12 border border-gray-300 rounded-lg px-3 text-base bg-white"
              >
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800 font-semibold">
                📋 You will add allergies, medications, and conditions next.
              </p>
              <p className="text-xs text-blue-600 mt-1">
                First, let&apos;s set up your secure 4-digit PIN.
              </p>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <PinInput value={form.pin} onChange={(v) => set("pin", v)} label="Create a 4-digit PIN" />
            {form.pin.length === 4 && (
              <PinInput value={form.pinConfirm} onChange={(v) => set("pinConfirm", v)} label="Confirm your PIN" />
            )}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="text-sm text-yellow-800">
                ⚠️ Remember this PIN. There is no email recovery — you own your data.
              </p>
            </div>
          </>
        )}

        {error && (
          <p className="text-red-600 text-sm font-semibold bg-red-50 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          {step > 1 && (
            <Button
              variant="outline"
              onClick={() => setStep((s) => (s - 1) as Step)}
              className="flex-1 h-12 font-bold"
            >
              Back
            </Button>
          )}
          {step < 3 ? (
            <Button
              onClick={() => setStep((s) => (s + 1) as Step)}
              disabled={
                (step === 1 && (!form.name || !form.dateOfBirth || !form.nationality)) ||
                (step === 2 && !form.bloodType)
              }
              className="flex-1 h-12 font-bold bg-blue-900 hover:bg-blue-800"
            >
              Continue →
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={loading || form.pin.length !== 4 || form.pin !== form.pinConfirm}
              className="flex-1 h-12 font-bold bg-blue-900 hover:bg-blue-800"
            >
              {loading ? "Creating..." : "Create Passport"}
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
