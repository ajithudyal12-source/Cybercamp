"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldAlert,
  ShieldCheck,
  LayoutDashboard,
  PhoneCall,
  Database,
  HardDrive,
  Smartphone,
  Gamepad2,
  BookOpen,
  Megaphone,
  Award,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface HealthPayload {
  storage_mode: "supabase" | "local-fallback";
  supabase_configured: boolean;
}

export function Navbar() {
  const pathname = usePathname();
  const [health, setHealth] = useState<HealthPayload | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthPayload | null) => {
        if (mounted && data) setHealth(data);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const navItems = [
    { href: "/", label: "Analyzer", icon: ShieldCheck },
    { href: "/app-checker", label: "Apps", icon: Smartphone },
    { href: "/digital-arrest", label: "Digital Arrest", icon: ShieldAlert },
    { href: "/simulator", label: "Simulator", icon: Gamepad2 },
    { href: "/learning", label: "Learn", icon: BookOpen },
    { href: "/quizzes", label: "Quiz", icon: Award },
    { href: "/community", label: "Community", icon: Megaphone },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin", label: "Admin", icon: Shield },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10/80 bg-[#060a13]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-400/15 ring-1 ring-lime-400/45">
            <ShieldCheck className="h-5 w-5 text-lime-400" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">
              CyberCamp
            </span>
            <span className="block text-[11px] text-neutral-400">
              Think Before You Click
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "bg-lime-400/15 text-lime-300 ring-1 ring-lime-400/40"
                    : "text-neutral-300 hover:bg-neutral-900/80 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {health && (
            <span
              title={
                health.storage_mode === "supabase"
                  ? "Connected to Supabase PostgreSQL"
                  : "Running in Local Fallback storage mode (no Supabase keys needed)"
              }
              className={cn(
                "hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 md:inline-flex",
                health.storage_mode === "supabase"
                  ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30"
                  : "bg-neutral-900/90 text-neutral-300 ring-white/15"
              )}
            >
              {health.storage_mode === "supabase" ? (
                <Database className="h-3 w-3" />
              ) : (
                <HardDrive className="h-3 w-3 text-lime-400" />
              )}
              {health.storage_mode === "supabase"
                ? "Supabase Connected"
                : "Local Fallback Ready"}
            </span>
          )}

          <Link
            href="/digital-arrest#emergency"
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/40 transition hover:bg-rose-500/25"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>Helpline 1930</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
