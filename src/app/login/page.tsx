"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  HardDrive,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SessionUser } from "@/lib/auth/local-auth";

export default function LoginPage() {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { authenticated?: boolean; user?: SessionUser | null } | null) => {
        if (active && json?.authenticated && json.user) {
          setCurrentUser(json.user);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (supabase) {
        if (isRegister) {
          const { error: signUpErr } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name } },
          });
          if (signUpErr) setError(signUpErr.message);
          else setMessage("Registration submitted! Check your email to verify.");
        } else {
          const { error: signInErr } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (signInErr) setError(signInErr.message);
          else {
            router.push("/dashboard");
            router.refresh();
          }
        }
        return;
      }

      // Local Auth API (when Supabase keys are blank in .env.local)
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        success: boolean;
        user?: SessionUser;
        error?: string;
      };

      if (!res.ok || !json.success || !json.user) {
        setError(json.error ?? "Authentication failed.");
        return;
      }

      setCurrentUser(json.user);
      setMessage(
        isRegister
          ? `Account created! Signed in as ${json.user.name}.`
          : `Signed in as ${json.user.name} (${json.user.role}).`
      );
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 600);
    } catch {
      setError("Network error during authentication.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      setMessage("Signed out.");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(role: "student" | "admin") {
    setIsRegister(false);
    setError(null);
    if (role === "admin") {
      setEmail("admin@cybercamp.local");
      setPassword("Admin@2026");
    } else {
      setEmail("student@cybercamp.local");
      setPassword("CyberCamp@2026");
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="cyber-panel-3d space-y-5 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-400/15 ring-1 ring-lime-400/40">
            <ShieldCheck className="h-6 w-6 text-lime-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">
              {currentUser
                ? "Active Account Session"
                : isRegister
                  ? "Create CyberCamp Account"
                  : "Sign In to CyberCamp"}
            </h1>
            <p className="text-xs text-neutral-400">
              {supabase
                ? "Connected to Supabase Auth"
                : "Local HMAC Session Auth (Ready out-of-the-box)"}
            </p>
          </div>
        </div>

        {currentUser ? (
          <div className="space-y-4 rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-4 text-xs">
            <div className="flex items-center gap-2 font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Signed in as {currentUser.name}</span>
            </div>
            <p className="text-neutral-300">
              Email: <span className="font-mono">{currentUser.email}</span>
              <br />
              Role:{" "}
              <span className="font-mono uppercase text-lime-300">
                {currentUser.role}
              </span>
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="flex-1 rounded-xl bg-lime-400 px-3 py-2 text-xs font-semibold text-black hover:bg-lime-300"
              >
                Open Dashboard
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-neutral-950 px-3 py-2 text-xs font-semibold text-neutral-100 hover:border-rose-500/50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <>
            {!supabase && (
              <div className="space-y-2 rounded-xl border border-lime-400/25 bg-lime-400/10 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-lime-300">
                  <HardDrive className="h-3.5 w-3.5" />
                  <span>Quick Demo Accounts (Local Auth)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo("student")}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-neutral-950 px-2.5 py-1 text-[11px] text-neutral-100 hover:border-lime-400/50"
                  >
                    <Sparkles className="h-3 w-3 text-lime-400" />
                    Fill Student Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("admin")}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-neutral-950 px-2.5 py-1 text-[11px] text-neutral-100 hover:border-lime-400/50"
                  >
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    Fill Admin Demo
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="mb-1 block text-xs text-neutral-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ajith Kumar"
                    className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs text-neutral-300">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@cybercamp.local"
                  className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-neutral-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-white/15 bg-[#050608] px-3 py-2 text-sm text-white focus:border-lime-400 focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-2.5 text-xs text-rose-200">
                  {error}
                </p>
              )}
              {message && (
                <p className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-2.5 text-xs text-emerald-200">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-semibold text-black hover:bg-lime-300 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isRegister ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                <span>{isRegister ? "Create Account" : "Sign In"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRegister((v) => !v);
                  setError(null);
                  setMessage(null);
                }}
                className="w-full text-center text-xs text-lime-400 hover:underline"
              >
                {isRegister
                  ? "Already have an account? Sign in"
                  : "New user? Create an account"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
