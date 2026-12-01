"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  Coins,
  FileCheck2,
  Landmark,
  Scale,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { PERSONA_META, type PersonaCode } from "@/config/brand";

const SAMPLE_PROMPTS = [
  {
    label: "Citizen (e-Jagriti)",
    query: "My health insurance claim of Rs 2,40,000 was rejected 5 months ago, how do I file on e-Jagriti?",
  },
  {
    label: "Advocate (BNSS 531)",
    query: "Offence occurred before July 1 2024 but FIR registered after, does CrPC or BNSS apply for bail?",
  },
  {
    label: "Law Firm (120-Day)",
    query: "Commercial court written statement 120 day limit and e-filing 3.0 bookmarking checklist",
  },
  {
    label: "CA (GST 74A / DIN)",
    query: "Received GST DRC-01 notice for FY 2024-25 under Sec 74A without valid DIN",
  },
  {
    label: "CS (FCRA 20%)",
    query: "NGO FCRA 20% administrative expense cap and SBI New Delhi FC-4 compliance",
  },
  {
    label: "Uncovered Query (<0.70)",
    query: "Autonomous drone airspace customs duty valuation in SEZ free trade zone",
  },
];

const PERSONA_ORDER: PersonaCode[] = ["CITIZEN", "SOLO_ADVOCATE", "LAW_FIRM", "CA", "CS"];

function PersonaIcon({ code }: { code: PersonaCode }) {
  switch (code) {
    case "CITIZEN":
      return <UserCheck className="h-4 w-4" />;
    case "SOLO_ADVOCATE":
      return <Scale className="h-4 w-4" />;
    case "LAW_FIRM":
      return <Landmark className="h-4 w-4" />;
    case "CA":
      return <Calculator className="h-4 w-4" />;
    case "CS":
      return <Building2 className="h-4 w-4" />;
  }
}

export function QuickIntentTester({
  isLoggedIn,
  referralCode,
}: {
  isLoggedIn: boolean;
  referralCode?: string;
}) {
  const [query, setQuery] = useState(SAMPLE_PROMPTS[0].query);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    detectedIntent: string;
    confidence: number;
    threshold: number;
    customerSegment: PersonaCode;
    suggestedServiceCode: string | null;
    isGap: boolean;
    previewSummary: string;
    flywheelEventId: string | null;
  } | null>(null);

  async function handleRun(textOverride?: string) {
    const q = (textOverride ?? query).trim();
    if (!q) return;
    setLoading(true);
    try {
      const res = await fetch("/api/intent-gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, notifyUser: true }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  }

  const refSuffix = referralCode ? `&ref=${encodeURIComponent(referralCode)}` : "";

  return (
    <div className="rounded-2xl border border-[#e2ddd2] bg-white p-5 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#f0ece3]">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0e7c7b]">
          <Sparkles className="h-4 w-4" />
          Bounded Runtime Intent Classifier + Flywheel Router
        </div>
        <span className="rounded-full bg-[#faf8f4] px-2.5 py-0.5 text-[11px] font-medium text-[#526075] border border-[#e2ddd2]">
          Threshold: ≥ 0.70 · Deterministic Execution
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {SAMPLE_PROMPTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setQuery(item.query);
              void handleRun(item.query);
            }}
            className="rounded-full border border-[#e2ddd2] bg-[#faf8f4] px-2.5 py-1 text-[11px] font-medium text-[#172030] hover:border-[#0e7c7b] hover:bg-[#e6f4f3] transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleRun();
        }}
        className="mt-3 flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe your legal, consumer, tax, or corporate question..."
          className="flex-1 rounded-xl border border-[#d6d0c4] bg-[#faf8f4] px-4 py-2.5 text-sm text-[#172030] outline-none focus:border-[#0b1b34] focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b1b34] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142a4d] disabled:opacity-60"
        >
          {loading ? "Classifying..." : "Route Deterministically"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {result && (
        <div
          className={`mt-4 rounded-xl border p-4 text-sm ${
            result.isGap
              ? "border-amber-300 bg-amber-50/70"
              : "border-emerald-200 bg-emerald-50/60"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-[#0b1b34]">
              {result.isGap ? (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              )}
              <span>
                {result.isGap
                  ? "Intent Below Threshold — Build-Time Flywheel Triggered"
                  : `Matched: ${PERSONA_META[result.customerSegment].label}`}
              </span>
            </div>
            <span className="rounded-md bg-white px-2 py-0.5 text-xs font-mono font-semibold text-[#172030] border border-[#e2ddd2] tabular-nums">
              confidence {result.confidence.toFixed(2)} / {result.threshold.toFixed(2)}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#172030]">{result.previewSummary}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-[#526075]">
              intent={result.detectedIntent}
              {result.flywheelEventId ? ` · logged=${result.flywheelEventId.slice(0, 8)}...` : ""}
            </span>
            {!result.isGap && (
              <Link
                href={
                  isLoggedIn
                    ? `/workspace?persona=${result.customerSegment}`
                    : `/register?persona=${result.customerSegment}${refSuffix}`
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0e7c7b] hover:underline"
              >
                {isLoggedIn
                  ? `Open ${PERSONA_META[result.customerSegment].shortLabel} Workbench`
                  : `Register Free (100 Credits) to Run ${PERSONA_META[result.customerSegment].shortLabel} Tool`}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function PersonaShowcase({
  isLoggedIn,
  referralCode,
}: {
  isLoggedIn: boolean;
  referralCode?: string;
}) {
  const [selected, setSelected] = useState<PersonaCode>("CITIZEN");
  const active = PERSONA_META[selected];
  const refSuffix = referralCode ? `&ref=${encodeURIComponent(referralCode)}` : "";

  return (
    <div className="rounded-2xl border border-[#e2ddd2] bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap border-b border-[#e2ddd2] bg-[#faf8f4]">
        {PERSONA_ORDER.map((code) => {
          const item = PERSONA_META[code];
          const isCurrent = selected === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setSelected(code)}
              className={`flex-1 min-w-[160px] flex items-center justify-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                isCurrent
                  ? "border-[#0b1b34] bg-white text-[#0b1b34]"
                  : "border-transparent text-[#526075] hover:text-[#0b1b34] hover:bg-white/60"
              }`}
            >
              <PersonaIcon code={code} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 p-6 md:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#e6f4f3] px-3 py-1 text-xs font-semibold text-[#0e7c7b]">
            {active.audience}
          </div>
          <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#0b1b34]">
            {active.headline}
          </h3>
          <p className="text-sm sm:text-base leading-relaxed text-[#526075]">{active.summary}</p>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#526075] mb-2">
              Governing Statutes, Portals & Rules
            </div>
            <div className="flex flex-wrap gap-2">
              {active.keyLaws.map((law) => (
                <span
                  key={law}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2ddd2] bg-[#faf8f4] px-3 py-1 text-xs font-medium text-[#172030]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#b88a2e]" />
                  {law}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-4">
          <div className="space-y-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0e7c7b] mb-2">
                Included Freemium Tools (0 Credits after Sign-Up)
              </div>
              <ul className="space-y-1.5">
                {active.freeTools.map((tool) => (
                  <li key={tool} className="flex items-start gap-2 text-xs font-medium text-[#172030]">
                    <CheckCircle2 className="h-4 w-4 text-[#0e7c7b] shrink-0 mt-0.5" />
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[#d7b25f]/70 bg-[#f6eedb]/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8a6518]">
                  Paid Deliverable (Use Earned Credits)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#0b1b34] tabular-nums">
                  <Coins className="h-3 w-3 text-[#b88a2e]" />
                  {active.paidService.credits} Credits
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#0b1b34]">
                <FileCheck2 className="h-4 w-4 text-[#b88a2e] shrink-0" />
                {active.paidService.title}
              </div>
            </div>
          </div>

          <Link
            href={
              isLoggedIn
                ? `/workspace?persona=${selected}`
                : `/register?persona=${selected}${refSuffix}`
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b1b34] px-4 py-3 text-sm font-semibold text-white hover:bg-[#142a4d] transition-colors"
          >
            {isLoggedIn
              ? `Launch ${active.shortLabel} Workbench`
              : `Register as ${active.shortLabel} & Claim 100 Credits`}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
