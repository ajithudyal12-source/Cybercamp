"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Database,
  Gamepad2,
  HardDrive,
  HeartHandshake,
  History,
  Languages,
  LayoutDashboard,
  LogIn,
  Megaphone,
  Menu,
  PhoneCall,
  QrCode,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AccessibilityProvider,
  useAccessibility,
} from "@/components/providers/accessibility-context";
import type { SupportedLang } from "@/lib/i18n/translations";

interface HealthPayload {
  storage_mode: "supabase" | "local-fallback";
  supabase_configured: boolean;
}

const NAV_GROUPS = [
  {
    title: "Detection Suite",
    items: [
      { href: "/", label: "Text, URL & Screenshot OCR", icon: ShieldCheck },
      { href: "/qr-scanner", label: "QR & UPI Trap Scanner", icon: QrCode },
      { href: "/app-checker", label: "App & APK Manifest Check", icon: Smartphone },
      { href: "/digital-arrest", label: "Digital Arrest & Live Call", icon: ShieldAlert },
    ],
  },
  {
    title: "Awareness & Community",
    items: [
      { href: "/simulator", label: "Scam Simulator", icon: Gamepad2 },
      { href: "/learning", label: "Learning & Triage", icon: BookOpen },
      { href: "/quizzes", label: "Quiz & Certificate", icon: Award },
      { href: "/community", label: "Community & Alerts", icon: Megaphone },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/dashboard", label: "Security Dashboard", icon: LayoutDashboard },
      { href: "/history", label: "Opt-In Scan History", icon: History },
      { href: "/admin", label: "Admin Console", icon: Shield },
      { href: "/enterprise", label: "Enterprise B2B SaaS", icon: ShieldCheck },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  "/": "Command Center & Multi-Modal Scam Analyzer",
  "/qr-scanner": "QR Code ('Quishing') & UPI Intent Inspector",
  "/app-checker": "Malicious App & APK Manifest Inspector",
  "/digital-arrest": "Digital Arrest Defence & Live Call Monitor",
  "/simulator": "Interactive Scam Simulator",
  "/learning": "Cyber Awareness Hub & Emergency Triage",
  "/quizzes": "Certification Quiz & Awareness Certificate",
  "/community": "Community Scam Reporting & Threat Feed",
  "/dashboard": "Personal Security Dashboard",
  "/history": "Opt-In Scan History",
  "/admin": "Admin Moderation & Rule Console",
  "/login": "Account & Supabase Authentication",
};

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const { lang, setLang, familyMode, setFamilyMode, t } = useAccessibility();

  useEffect(() => {
    let mounted = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthPayload | null) => {
        if (mounted && data) setHealth(data);
      })
      .catch(() => undefined);
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; user?: { name?: string } | null } | null) => {
        if (mounted && data?.authenticated && data.user?.name) {
          setUserName(data.user.name);
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const currentTitle = ROUTE_TITLES[pathname] ?? "CyberCamp Security Platform";

  if (pathname === "/enterprise") {
    return <>{children}</>;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#040508]/95 px-3.5 py-5">
      <div className="space-y-6">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl border border-white/15 bg-neutral-950/90 px-3 py-2.5 shadow-inner"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-lime-400/20 to-white/10 ring-1 ring-lime-400/45 shadow-lg shadow-lime-400/10">
            <ShieldCheck className="h-5 w-5 text-lime-400" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-bold tracking-tight text-white">
              CyberCamp
            </span>
            <span className="block truncate text-[11px] text-lime-300/90">
              AI Scam Defense Hub
            </span>
          </div>
        </Link>

        <nav className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all",
                        active
                          ? "bg-white/10 text-white ring-1 ring-lime-400/50 shadow-md shadow-lime-400/10"
                          : "text-neutral-300 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-lime-400" : "text-neutral-400"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-3 pt-4">
        {health && (
          <div className="rounded-xl border border-white/10 bg-neutral-950/90 p-3 text-[11px]">
            <div className="flex items-center gap-2 font-semibold text-white">
              {health.storage_mode === "supabase" ? (
                <Database className="h-3.5 w-3.5 text-lime-400" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-lime-400" />
              )}
              <span>
                {health.storage_mode === "supabase"
                  ? "Supabase Cloud Active"
                  : "Local Fallback Mode"}
              </span>
            </div>
            <p className="mt-1 text-[10px] text-neutral-400">
              Hybrid Deterministic Engine Online
            </p>
          </div>
        )}

        <Link
          href="/digital-arrest#emergency"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-between rounded-xl border border-rose-500/35 bg-rose-950/35 px-3 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-950/55"
        >
          <span className="flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-rose-400" />
            {t.emergencyCta}
          </span>
          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] text-rose-300">
            SOS
          </span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full">
      <aside className="no-print hidden w-64 shrink-0 border-r border-white/10 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-68 max-w-[82vw] border-r border-white/15 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#040508]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-white/15 bg-neutral-950 p-2 text-white hover:border-lime-400/50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-lime-400">
                  CyberCamp Security
                </p>
                <h2 className="text-sm font-semibold text-white sm:text-base">
                  {currentTitle}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Language Switcher (EN / HI / KN) */}
              <div className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-neutral-950/90 px-2 py-1 text-[11px]">
                <Languages className="h-3.5 w-3.5 text-lime-400" />
                {(["en", "hi", "kn"] as SupportedLang[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={cn(
                      "rounded px-1.5 py-0.5 font-semibold uppercase transition",
                      lang === code
                        ? "bg-lime-400 text-black"
                        : "text-neutral-300 hover:text-white"
                    )}
                  >
                    {code}
                  </button>
                ))}
              </div>

              {/* Family Safe Mode Toggle */}
              <button
                type="button"
                onClick={() => setFamilyMode(!familyMode)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
                  familyMode
                    ? "border-lime-400/60 bg-lime-400/20 text-lime-200"
                    : "border-white/15 bg-neutral-950/90 text-neutral-200 hover:border-lime-400/50"
                )}
              >
                <HeartHandshake className="h-3.5 w-3.5 text-lime-400" />
                <span className="hidden sm:inline">{t.familyModeLabel}</span>
              </button>

              <Link
                href="/enterprise"
                className="inline-flex items-center gap-1.5 rounded-lg border border-lime-400/40 bg-lime-400/10 px-2.5 py-1.5 text-xs font-semibold text-lime-300 transition hover:bg-lime-400/20"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-lime-400" />
                <span className="hidden sm:inline">B2B SaaS</span>
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-neutral-950/90 px-2.5 py-1.5 text-xs font-medium text-white hover:border-lime-400/50"
              >
                <LogIn className="h-3.5 w-3.5 text-lime-400" />
                <span className="hidden md:inline">
                  {userName ?? "Account"}
                </span>
              </Link>

              <Link
                href="/digital-arrest#emergency"
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-500/40 hover:bg-rose-500/30"
              >
                <PhoneCall className="h-3.5 w-3.5 text-rose-400" />
                <span>1930</span>
              </Link>
            </div>
          </div>

          {familyMode && (
            <div className="border-t border-lime-400/30 bg-lime-950/40 px-4 py-2 text-center text-xs font-medium text-lime-100 sm:text-sm">
              {t.familyBanner}
            </div>
          )}
        </header>

        <main className="flex-1">{children}</main>

        <footer className="no-print border-t border-white/10 bg-[#020305]/95 py-5 text-xs text-neutral-400">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-neutral-200">CyberCamp — {t.tagline}</p>
            <p className="text-neutral-400">
              National Cyber Crime Helpline:{" "}
              <span className="font-semibold text-lime-400">1930</span> •{" "}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline decoration-lime-400/60 underline-offset-2 hover:text-lime-300"
              >
                cybercrime.gov.in
              </a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AccessibilityProvider>
      <AppShellInner>{children}</AppShellInner>
    </AccessibilityProvider>
  );
}
