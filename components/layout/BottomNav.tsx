"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", icon: "🏠", label: "Home" },
  { href: "/records", icon: "📋", label: "Records" },
  { href: "/records/add", icon: "➕", label: "Add" },
  { href: "/emergency", icon: "🆘", label: "Emergency" },
  { href: "/share", icon: "📱", label: "Share" },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="grid grid-cols-5 max-w-md mx-auto">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center py-3 gap-1 text-[10px] font-semibold transition-colors",
              path.startsWith(item.href) ? "text-blue-600" : "text-gray-400"
            )}
          >
            <span className="text-xl">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
