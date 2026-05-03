"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DeleteRecordButton({ id }: { id: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/records/${id}`, { method: "DELETE" });
      if (res.ok) router.push("/records");
    } finally {
      setLoading(false);
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div className="flex gap-2">
        <button
          onClick={handleDelete}
          disabled={loading}
          className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors disabled:opacity-50"
        >
          {loading ? "Deleting…" : "Yes, delete"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="flex-1 h-10 rounded-xl border border-slate-700 text-sm font-medium text-slate-400 hover:bg-slate-800 transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="w-full h-10 rounded-xl border border-red-900 text-sm font-medium text-red-400 hover:border-red-700 hover:text-red-300 transition-colors"
    >
      Delete record
    </button>
  );
}
