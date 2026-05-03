import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 flex flex-col relative overflow-hidden">

      {/* Radial coral glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(244,63,94,0.12)_0%,_transparent_60%)] pointer-events-none" />

      {/* Top bar */}
      <header className="relative flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-gradient-to-br from-rose-400 to-rose-600 rounded-lg flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
            </svg>
          </div>
          <span className="text-slate-50 text-sm font-semibold tracking-tight">Health Passport</span>
        </div>
        <div className="flex gap-2">
          <Link href="/provider/login">
            <span className="text-slate-500 hover:text-slate-300 text-xs font-medium px-4 py-1.5 transition-colors">
              Provider Portal
            </span>
          </Link>
          <Link href="/login">
            <span className="border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-slate-50 text-sm font-medium px-4 py-1.5 rounded-lg transition-colors">
              Sign in →
            </span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <div className="relative flex-1 flex flex-col justify-center px-6 pb-16 max-w-sm mx-auto w-full">

        {/* Status badge */}
        <div className="flex items-center gap-2 mb-8 w-fit bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
          For refugees &amp; displaced persons
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl font-light tracking-tight text-slate-50 leading-[1.05] mb-5">
          Health<br /><span className="text-rose-400">Passport</span>
        </h1>

        <p className="text-slate-400 text-lg max-w-md mb-10 leading-relaxed">
          Share records with any doctor via QR code. Auto-translates in 6 languages. No email or phone required.
        </p>

        {/* CTAs */}
        <div className="space-y-3">
          <Link href="/register" className="block">
            <button className="w-full h-12 bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-rose-500/25">
              Create a passport
            </button>
          </Link>
          <Link href="/login" className="block">
            <button className="w-full h-12 border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-slate-50 rounded-xl text-sm font-medium transition-colors">
              I already have one
            </button>
          </Link>
        </div>

        {/* Feature cards */}
        <div className="mt-10 grid grid-cols-3 gap-3">
          {[
            {
              icon: (
                <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              ),
              label: "PIN only",
              desc: "No email",
            },
            {
              icon: (
                <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                </svg>
              ),
              label: "6 languages",
              desc: "Auto-translated",
            },
            {
              icon: (
                <svg className="w-5 h-5 text-rose-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 8.25h3m-3 3h3m-3 3h3" />
                </svg>
              ),
              label: "Works offline",
              desc: "Always available",
            },
          ].map((f) => (
            <div key={f.label} className="bg-gray-900 border border-slate-800 rounded-2xl p-4 flex flex-col items-center gap-2">
              <div className="w-10 h-10 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-center">
                {f.icon}
              </div>
              <p className="text-slate-50 font-semibold text-xs text-center">{f.label}</p>
              <p className="text-slate-400 text-[10px] text-center">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative pb-8 px-6 space-y-2 text-center">
        <p className="text-slate-700 text-xs">
          Patient-owned · Open source · Free to use
        </p>
      </div>
    </main>
  );
}
