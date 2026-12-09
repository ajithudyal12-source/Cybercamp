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
      <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-lime-400/14 blur-3xl" />
      <div className="pointer-events-none absolute right-10 bottom-6 h-36 w-36 rounded-full bg-white/8 blur-2xl" />

      {/* Interactive 3D Stage */}
      <div
        className="relative flex h-64 w-full max-w-[360px] items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-neutral-950/95 via-[#07090d]/98 to-black shadow-2xl transition-transform duration-200 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          boxShadow:
            "0 30px 60px -15px rgba(163, 230, 53, 0.16), 0 0 0 1px rgba(255, 255, 255, 0.10) inset",
        }}
      >
        {/* Subtle Inner Grid */}
        <div
          className="pointer-events-none absolute inset-3 rounded-xl border border-white/10 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        {/* Orbiting 3D Rings */}
        <div
          className="orbit-ring-1 pointer-events-none absolute h-44 w-44 rounded-full border-2 border-dashed border-lime-400/45"
          style={{ transformStyle: "preserve-3d" }}
        />
        <div
          className="orbit-ring-2 pointer-events-none absolute h-52 w-52 rounded-full border border-white/20"
          style={{ transformStyle: "preserve-3d" }}
        />

        {/* Floating Central 3D Shield Core */}
        <div
          className="float-slow relative flex flex-col items-center justify-center rounded-2xl border border-white/20 bg-black/90 px-6 py-5 shadow-xl backdrop-blur-md"
          style={{ transform: "translateZ(46px)" }}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-400/20 to-white/10 ring-1 ring-lime-400/50 shadow-lg shadow-lime-400/15">
            <ShieldCheck className="h-8 w-8 text-lime-400" />
          </div>
          <span className="mt-2.5 text-xs font-bold tracking-wider uppercase text-white">
            Defense Core v1
          </span>
          <span className="mt-0.5 text-[11px] text-lime-300/90">
            Hybrid Risk Engine
          </span>
        </div>

        {/* 3D Floating Telemetry Satellites */}
        <div
          className="absolute top-3 left-3 flex items-center gap-1.5 rounded-lg border border-white/15 bg-neutral-950/95 px-2.5 py-1 text-[10px] font-semibold text-white shadow-lg"
          style={{ transform: "translateZ(62px)" }}
        >
          <Lock className="h-3 w-3 text-lime-400" />
          Phishing Guard
        </div>

        <div
          className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg border border-rose-400/35 bg-neutral-950/95 px-2.5 py-1 text-[10px] font-semibold text-rose-200 shadow-lg"
          style={{ transform: "translateZ(68px)" }}
        >
          <ShieldAlert className="h-3 w-3 text-rose-400" />
          Digital Arrest
        </div>

        <div
          className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg border border-lime-400/35 bg-neutral-950/95 px-2.5 py-1 text-[10px] font-semibold text-lime-200 shadow-lg"
          style={{ transform: "translateZ(58px)" }}
        >
          <Radar className="h-3 w-3 text-lime-400" />
          URL Zero-SSRF
        </div>

        <div
          className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg border border-white/15 bg-neutral-950/95 px-2.5 py-1 text-[10px] font-semibold text-neutral-100 shadow-lg"
          style={{ transform: "translateZ(64px)" }}
        >
          <Smartphone className="h-3 w-3 text-amber-400" />
          APK Scanner
        </div>
      </div>
    </div>
  );
}
