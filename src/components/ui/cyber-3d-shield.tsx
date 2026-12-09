"use client";

import { useState } from "react";
import { Lock, Radar, ShieldCheck, Smartphone, ShieldAlert } from "lucide-react";

export function Cyber3DShield() {
  const [tilt, setTilt] = useState({ rx: 6, ry: -8 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 16).toFixed(2)),
      ry: Number((x * 18).toFixed(2)),
    });
  }

  function handleMouseLeave() {
    setTilt({ rx: 6, ry: -8 });
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-[290px] w-full items-center justify-center select-none"
      style={{ perspective: "1000px" }}
    >
      {/* Ambient Cyber Glow */}
      <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute right-10 bottom-6 h-36 w-36 rounded-full bg-blue-600/20 blur-2xl" />

      {/* Interactive 3D Stage */}
      <div
        className="relative flex h-64 w-full max-w-[360px] items-center justify-center rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-slate-900/90 via-[#081225]/95 to-slate-950/95 shadow-2xl transition-transform duration-200 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          boxShadow:
            "0 30px 60px -15px rgba(6, 182, 212, 0.25), 0 0 0 1px rgba(56, 189, 248, 0.12) inset",
        }}
      >
        {/* Subtle Inner Grid */}
        <div
          className="pointer-events-none absolute inset-3 rounded-xl border border-cyan-500/15 opacity-50"
          style={{
            backgroundImage:
              "linear-gradient(rgba(34,211,238,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.12) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        {/* Orbiting 3D Rings */}
        <div
          className="orbit-ring-1 pointer-events-none absolute h-44 w-44 rounded-full border-2 border-dashed border-cyan-400/40"
          style={{ transformStyle: "preserve-3d" }}
        />
        <div
          className="orbit-ring-2 pointer-events-none absolute h-52 w-52 rounded-full border border-blue-400/30"
          style={{ transformStyle: "preserve-3d" }}
        />

        {/* Floating Central 3D Shield Core */}
        <div
          className="float-slow relative flex flex-col items-center justify-center rounded-2xl border border-cyan-300/40 bg-slate-950/85 px-6 py-5 shadow-xl backdrop-blur-md"
          style={{ transform: "translateZ(46px)" }}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/25 to-blue-500/25 ring-1 ring-cyan-300/50 shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="h-8 w-8 text-cyan-300" />
          </div>
          <span className="mt-2.5 text-xs font-bold tracking-wider uppercase text-cyan-300">
            Defense Core v1
          </span>
          <span className="mt-0.5 text-[11px] text-slate-400">
            Hybrid Risk Engine
          </span>
        </div>

        {/* 3D Floating Telemetry Satellites */}
        <div
          className="absolute top-3 left-3 flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-slate-900/90 px-2.5 py-1 text-[10px] font-semibold text-cyan-200 shadow-lg"
          style={{ transform: "translateZ(62px)" }}
        >
          <Lock className="h-3 w-3 text-cyan-400" />
          Phishing Guard
        </div>

        <div
          className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg border border-rose-400/35 bg-slate-900/90 px-2.5 py-1 text-[10px] font-semibold text-rose-200 shadow-lg"
          style={{ transform: "translateZ(68px)" }}
        >
          <ShieldAlert className="h-3 w-3 text-rose-400" />
          Digital Arrest
        </div>

        <div
          className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-slate-900/90 px-2.5 py-1 text-[10px] font-semibold text-emerald-200 shadow-lg"
          style={{ transform: "translateZ(58px)" }}
        >
          <Radar className="h-3 w-3 text-emerald-400" />
          URL Zero-SSRF
        </div>

        <div
          className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-slate-900/90 px-2.5 py-1 text-[10px] font-semibold text-amber-200 shadow-lg"
          style={{ transform: "translateZ(64px)" }}
        >
          <Smartphone className="h-3 w-3 text-amber-400" />
          APK Scanner
        </div>
      </div>
    </div>
  );
}
