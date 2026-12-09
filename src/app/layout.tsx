import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "CyberCamp | Think Before You Click. Detect Before You Trust.",
  description:
    "AI-Powered Cyber Security Awareness & Scam Detection Platform for Phishing, Digital Arrest Scams, and Malicious Applications.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#040812] text-slate-100">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
