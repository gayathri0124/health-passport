interface SourceBadgeProps {
  source: string;
  confidence: string;
  provider?: {
    name: string;
  } | null;
  organization?: {
    name: string;
    isVerified: boolean;
  } | null;
  verifiedByProvider?: {
    name: string;
    organization: {
      name: string;
    };
  } | null;
  className?: string;
}

export function SourceBadge({ source, confidence, provider, organization, verifiedByProvider, className = "" }: SourceBadgeProps) {
  if (source === "provider" && confidence === "verified") {
    const orgName = organization?.name || "Verified Organization";
    const doctorName = provider?.name ? ` · ${provider.name}` : "";
    const isOrgVerified = organization?.isVerified ?? true;

    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${isOrgVerified ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-900 text-slate-400 border border-slate-700'} ${className}`}>
        <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        Trusted Org · {orgName}{doctorName}
      </span>
    );
  }

  if (source === "self_reported" && confidence === "verified") {
    const orgName = verifiedByProvider?.organization?.name;
    const label = orgName ? `Confirmed · ${orgName}` : "Confirmed by provider";
    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-950 text-teal-400 border border-teal-800 ${className}`}>
        <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        {label}
      </span>
    );
  }

  if (source === "self_reported") {
    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-800 ${className}`}>
        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        Self-reported · Unverified
      </span>
    );
  }

  if (source === "document_upload" && confidence === "ai_extracted") {
    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-950 text-violet-400 border border-violet-800 ${className}`}>
        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        </svg>
        AI extracted · Review
      </span>
    );
  }

  return null;
}
