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

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#050a16]/95 px-3.5 py-5">
      <div className="space-y-6">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl border border-cyan-500/20 bg-slate-900/70 px-3 py-2.5 shadow-inner"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/25 to-blue-600/25 ring-1 ring-cyan-400/40 shadow-lg shadow-cyan-500/15">
            <ShieldCheck className="h-5 w-5 text-cyan-300" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-bold tracking-tight text-white">
              CyberCamp
            </span>
            <span className="block truncate text-[11px] text-cyan-300/85">
              AI Scam Defense Hub
            </span>
          </div>
        </Link>

        <nav className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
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
                          ? "bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-200 ring-1 ring-cyan-400/40 shadow-md shadow-cyan-500/10"
                          : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-cyan-300" : "text-slate-400"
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
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3 text-[11px]">
            <div className="flex items-center gap-2 font-semibold text-slate-200">
              {health.storage_mode === "supabase" ? (
                <Database className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-cyan-400" />
              )}
              <span>
                {health.storage_mode === "supabase"
                  ? "Supabase Cloud Active"
                  : "Local Fallback Mode"}
              </span>
            </div>
            <p className="mt-1 text-[10px] text-slate-400">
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
      <aside className="no-print hidden w-64 shrink-0 border-r border-slate-800/80 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-68 max-w-[82vw] border-r border-slate-800 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-slate-800/80 bg-[#050a16]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-200 hover:border-cyan-500/50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">
                  CyberCamp Security
                </p>
                <h2 className="text-sm font-semibold text-white sm:text-base">
                  {currentTitle}
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Language Switcher (EN / HI / KN) */}
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2 py-1 text-[11px]">
                <Languages className="h-3.5 w-3.5 text-cyan-400" />
                {(["en", "hi", "kn"] as SupportedLang[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={cn(
                      "rounded px-1.5 py-0.5 font-semibold uppercase transition",
                      lang === code
                        ? "bg-cyan-500 text-slate-950"
                        : "text-slate-300 hover:text-white"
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
                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-700/80 bg-slate-900/90 text-slate-300 hover:border-cyan-500/50"
                )}
              >
                <HeartHandshake className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden sm:inline">{t.familyModeLabel}</span>
              </button>

              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/50"
              >
                <LogIn className="h-3.5 w-3.5 text-cyan-400" />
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
            <div className="border-t border-emerald-500/30 bg-emerald-950/50 px-4 py-2 text-center text-xs font-medium text-emerald-100 sm:text-sm">
              {t.familyBanner}
            </div>
          )}
        </header>

        <main className="flex-1">{children}</main>

        <footer className="no-print border-t border-slate-800/80 bg-[#040812]/90 py-5 text-xs text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>CyberCamp — {t.tagline}</p>
            <p className="text-slate-500">
              National Cyber Crime Helpline:{" "}
              <span className="font-semibold text-amber-400">1930</span> •{" "}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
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
