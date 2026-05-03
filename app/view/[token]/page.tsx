import { Suspense } from "react";
import { cookies } from "next/headers";
import { ProviderPortal, type ProviderViewRecordJson } from "@/components/view/ProviderPortal";
import type { Language } from "@/types";

function ProviderLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-white flex flex-col items-center justify-center px-6 gap-4">
      <div className="h-10 w-10 rounded-full border-2 border-teal-200 border-t-teal-600 animate-spin" />
      <p className="text-sm text-slate-500 font-medium">Loading shared passport…</p>
    </div>
  );
}

export default async function ProviderViewPage({
  params,
  searchParams,
}: {
  params: { token: string };
  searchParams: { lang?: string };
}) {
  const VALID: Language[] = ["en", "ar", "fr", "es", "uk", "sw"];
  const raw = searchParams.lang;
  const targetLang = VALID.includes(raw as Language) ? (raw as Language) : "en";

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/view/${params.token}?lang=${targetLang}`, { 
    cache: "no-store",
    headers: {
      Cookie: cookies().toString()
    }
  });

  if (!res.ok) {
    let message = "This link is unavailable or has expired.";
    try {
      const data = await res.json();
      message = data.error ?? message;
    } catch {
      /* ignore */
    }
    return (
      <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col items-center justify-center px-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-5">
          <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </div>
        <h1 className="text-lg font-semibold text-slate-900 tracking-tight">Link unavailable</h1>
        <p className="text-slate-500 text-sm mt-1.5 max-w-xs">{message}</p>
      </main>
    );
  }

  const { patient, records, emergencyLabels, shareToken, hasConsent, sessionRole } = await res.json();

  const viewsLeft = shareToken.maxViews - shareToken.viewCount;

  const normalizedRecords = (records as ProviderViewRecordJson[]).map((r) => ({
    ...r,
    dateRecorded: typeof r.dateRecorded === "string" ? r.dateRecorded : String(r.dateRecorded),
    boosterDue: r.boosterDue ?? null,
  }));

  return (
    <Suspense fallback={<ProviderLoading />}>
      <ProviderPortal
        token={params.token}
        initialDisplayLang={targetLang}
        patient={patient}
        initialRecords={normalizedRecords}
        initialEmergencyLabels={emergencyLabels}
        shareMeta={{
          viewsLeft,
          expiresAt: typeof shareToken.expiresAt === "string" ? shareToken.expiresAt : String(shareToken.expiresAt),
        }}
        hasConsent={hasConsent}
        sessionRole={sessionRole}
      />
    </Suspense>
  );
}
