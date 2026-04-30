"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { RecordType, Severity } from "@/types";

const RECORD_TYPES: { value: RecordType; icon: string; label: string }[] = [
  { value: "allergy", icon: "⚠️", label: "Allergy" },
  { value: "medication", icon: "💊", label: "Medication" },
  { value: "condition", icon: "🏥", label: "Condition" },
  { value: "vaccination", icon: "💉", label: "Vaccination" },
  { value: "visit", icon: "🩺", label: "Doctor Visit" },
];

const SEVERITIES: Severity[] = ["mild", "moderate", "severe", "life-threatening"];

export default function AddRecordPage() {
  const router = useRouter();
  const [type, setType] = useState<RecordType | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    severity: "" as Severity | "",
    dosage: "",
    frequency: "",
    vaccineName: "",
    vaccineDate: "",
    batchNumber: "",
    boosterDue: "",
    recordedBy: "",
    dateRecorded: new Date().toISOString().split("T")[0],
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push("/records");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save record");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pb-10 bg-gray-50">
      <div className="bg-blue-900 text-white px-6 py-5 flex items-center gap-4">
        <Link href="/records" className="text-blue-300 text-xl">←</Link>
        <h1 className="text-xl font-black">Add Health Record</h1>
      </div>

      <div className="px-4 py-6 space-y-5 max-w-md mx-auto">
        {/* Type selection */}
        {!type && (
          <>
            <p className="font-bold text-gray-700">What type of record?</p>
            <div className="grid grid-cols-2 gap-3">
              {RECORD_TYPES.map((rt) => (
                <button
                  key={rt.value}
                  onClick={() => setType(rt.value)}
                  className="bg-white border-2 border-gray-200 hover:border-blue-400 rounded-2xl p-5 text-left transition-colors"
                >
                  <div className="text-3xl mb-2">{rt.icon}</div>
                  <p className="font-bold text-gray-900">{rt.label}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Form */}
        {type && (
          <>
            <div className="flex items-center gap-2 mb-2">
              <button onClick={() => setType("")} className="text-gray-400 text-lg">←</button>
              <p className="font-bold text-gray-700">
                {RECORD_TYPES.find((r) => r.value === type)?.icon}{" "}
                {RECORD_TYPES.find((r) => r.value === type)?.label}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Name / Title *</Label>
              <Input value={form.title} onChange={(e) => set("title", e.target.value)}
                placeholder={type === "allergy" ? "e.g. Penicillin" : type === "medication" ? "e.g. Metformin" : "Enter name"}
                className="h-12" />
            </div>

            <div className="space-y-2">
              <Label>Description *</Label>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Describe the reaction, dosage instructions, or diagnosis details"
                className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {type === "allergy" && (
              <div className="space-y-2">
                <Label>Severity</Label>
                <div className="grid grid-cols-2 gap-2">
                  {SEVERITIES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => set("severity", s)}
                      className={`h-10 rounded-xl text-sm font-bold capitalize border-2 transition-colors ${
                        form.severity === s
                          ? s === "life-threatening" ? "bg-red-600 text-white border-red-600"
                          : s === "severe" ? "bg-orange-500 text-white border-orange-500"
                          : s === "moderate" ? "bg-yellow-500 text-white border-yellow-500"
                          : "bg-green-500 text-white border-green-500"
                          : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {type === "medication" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Dosage</Label>
                  <Input value={form.dosage} onChange={(e) => set("dosage", e.target.value)}
                    placeholder="e.g. 500mg" className="h-12" />
                </div>
                <div className="space-y-2">
                  <Label>Frequency</Label>
                  <Input value={form.frequency} onChange={(e) => set("frequency", e.target.value)}
                    placeholder="e.g. Twice daily" className="h-12" />
                </div>
              </div>
            )}

            {type === "vaccination" && (
              <>
                <div className="space-y-2">
                  <Label>Vaccine Name</Label>
                  <Input value={form.vaccineName} onChange={(e) => set("vaccineName", e.target.value)}
                    placeholder="e.g. Pfizer-BioNTech BNT162b2" className="h-12" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Batch Number</Label>
                    <Input value={form.batchNumber} onChange={(e) => set("batchNumber", e.target.value)}
                      placeholder="Lot #" className="h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label>Booster Due</Label>
                    <Input type="date" value={form.boosterDue} onChange={(e) => set("boosterDue", e.target.value)}
                      className="h-12" />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Date *</Label>
                <Input type="date" value={form.dateRecorded} onChange={(e) => set("dateRecorded", e.target.value)}
                  className="h-12" />
              </div>
              <div className="space-y-2">
                <Label>Healthcare Provider</Label>
                <Input value={form.recordedBy} onChange={(e) => set("recordedBy", e.target.value)}
                  placeholder="Optional" className="h-12" />
              </div>
            </div>

            {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3">{error}</p>}

            <Button
              onClick={handleSubmit}
              disabled={loading || !form.title || !form.description || !form.dateRecorded}
              className="w-full h-14 text-base font-bold bg-blue-900 hover:bg-blue-800 rounded-2xl"
            >
              {loading ? "Saving..." : "Save Record"}
            </Button>
          </>
        )}
      </div>
    </main>
  );
}
