import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-700 flex flex-col items-center justify-center px-6 text-center text-white">
      <div className="text-7xl mb-6">🛂</div>
      <h1 className="text-4xl font-black leading-tight mb-3">
        Health Passport
      </h1>
      <p className="text-blue-200 text-lg mb-2 max-w-sm">
        Your medical history, always with you — across borders, languages, and clinics.
      </p>
      <p className="text-blue-300 text-sm mb-10 max-w-xs">
        No email required. Works offline. Share with any doctor via QR code.
      </p>

      <div className="w-full max-w-xs space-y-4">
        <Link href="/register" className="block">
          <Button className="w-full h-14 text-lg font-bold bg-white text-blue-900 hover:bg-blue-50 rounded-2xl">
            Create My Health Passport
          </Button>
        </Link>
        <Link href="/login" className="block">
          <Button variant="outline" className="w-full h-14 text-lg font-bold border-2 border-blue-300 text-white hover:bg-blue-800 rounded-2xl bg-transparent">
            I Already Have One
          </Button>
        </Link>
      </div>

      <p className="mt-12 text-blue-400 text-xs max-w-xs">
        Health Passport is free and open-source. Your data belongs to you.
      </p>
    </main>
  );
}
