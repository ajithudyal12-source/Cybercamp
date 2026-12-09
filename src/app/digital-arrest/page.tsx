import Link from "next/link";
import {
  AlertOctagon,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  PhoneCall,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { LiveCallDetector } from "@/components/analyzer/live-call-detector";

const RED_FLAGS = [
  {
    title: "Fake Courier / Illegal Parcel Accusation",
    detail:
      "Scammers claim a FedEx/DHL parcel linked to your Aadhaar contains drugs, fake passports, or contraband.",
  },
  {
    title: "Law Enforcement / TRAI Impersonation",
    detail:
      "Callers pretend to be CBI, NCB, ED, Mumbai Police, or TRAI officers and send forged 'arrest warrants' on WhatsApp.",
  },
  {
    title: "Video-Call Confinement ('Digital Custody')",
    detail:
      "Victims are ordered to keep Skype or WhatsApp video cameras on continuously and not hang up.",
  },
  {
    title: "Demands for Secrecy & 'Verification' Transfers",
    detail:
      "Scammers forbid telling family or local police and demand money be wired to 'RBI safe' or 'escrow' accounts.",
  },
];

export default function DigitalArrestPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-lime-400 hover:text-lime-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Scam Analyzer
        </Link>
        <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/40">
          I4C Advisory Reference (March 2025)
        </span>
      </div>

      <section className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-rose-950/30 to-black/95 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-1 h-7 w-7 shrink-0 text-rose-400" />
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Digital Arrest Awareness &amp; Emergency Response
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-neutral-100">
              India&apos;s National Cyber Crime Coordination Centre (I4C) clearly
              states: <strong>there is NO concept of &ldquo;digital arrest&rdquo;
              under Indian law</strong>. No police agency, CBI, ED, or court
              interrogates suspects on Skype/WhatsApp video or demands money
              transfers to prove innocence.
            </p>
          </div>
        </div>
      </section>

      <LiveCallDetector />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">
          Common Digital Arrest Warning Signs
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {RED_FLAGS.map((flag) => (
            <div
              key={flag.title}
              className="rounded-xl border border-white/10 bg-neutral-950/70 p-4"
            >
              <div className="flex items-center gap-2 text-amber-400">
                <AlertOctagon className="h-4 w-4 shrink-0" />
                <h3 className="text-sm font-semibold text-white">
                  {flag.title}
                </h3>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                {flag.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            What Real Authorities Actually Do
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-neutral-300">
            <li>• Issue formal physical/official notices with verifiable case records.</li>
            <li>• Never ask you to transfer savings for &ldquo;verification&rdquo; or &ldquo;audit&rdquo;.</li>
            <li>• Never isolate you on video calls or prohibit speaking to family or counsel.</li>
          </ul>
        </div>

        <div className="rounded-xl border border-rose-500/25 bg-rose-950/15 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-300">
            <XCircle className="h-4 w-4" />
            What Real Authorities NEVER Do
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-neutral-300">
            <li>• Never place anyone under &ldquo;digital custody&rdquo; over WhatsApp/Skype.</li>
            <li>• Never demand UPI, RTGS, or cryptocurrency transfers to drop charges.</li>
            <li>• Never request OTPs, netbanking passwords, or CVV numbers.</li>
          </ul>
        </div>
      </section>

      <section
        id="emergency"
        className="rounded-2xl border border-lime-400/30 bg-neutral-950/80 p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-amber-400">
              <PhoneCall className="h-5 w-5" />
              <h2 className="text-base font-bold text-white">
                Emergency Help — India Cyber Crime Helpline: 1930
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-neutral-300">
              1. Hang up immediately. 2. Inform a trusted family member. 3. If you
              transferred money or shared OTPs, call <strong>1930</strong> right
              away to freeze fraudulent fund trails and file a complaint online.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-lime-400 px-4 py-2 text-xs font-semibold text-black hover:bg-lime-300"
            >
              <span>National Cyber Crime Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://www.cert-in.org.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-neutral-900 px-4 py-2 text-xs font-semibold text-neutral-100 hover:bg-neutral-800"
            >
              <span>CERT-In</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
