import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Coins,
  Cpu,
  Database,
  FileSearch,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { getSessionUser } from "@/lib/auth";
import { checkDbHealth } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { PersonaShowcase, QuickIntentTester } from "@/components/HomepageClient";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;
  const referralCode = params.ref?.trim().toUpperCase();
  const [user, dbHealth] = await Promise.all([getSessionUser(), checkDbHealth()]);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <Navbar
        user={user}
        dbConnected={dbHealth.connected && dbHealth.schemaReady}
        dbMode={dbHealth.mode}
      />

      <main className="flex-1">
        {/* Referral Invitation Banner (if visitor arrived via a user's service/referral link) */}
        {referralCode && !user && (
          <div className="border-b border-[#d7b25f] bg-[#f6eedb] px-4 py-2.5 text-center text-xs sm:text-sm text-[#0b1b34]">
            You were invited via service referral code{" "}
            <span className="font-mono font-bold">{referralCode}</span>.{" "}
            <Link
              href={`/register?ref=${encodeURIComponent(referralCode)}`}
              className="font-semibold underline text-[#0e7c7b]"
            >
              Register free now
            </Link>{" "}
            to claim <strong>{BRAND_CONFIG.credits.signupWelcomeCredits + BRAND_CONFIG.credits.invitedServiceLoginBonus} starter credits</strong>{" "}
            and credit your inviter with <strong>+{BRAND_CONFIG.credits.referralLoginBonusCredits} bonus credits</strong>!
          </div>
        )}

        {/* Hero Section: About Us & What We Do */}
        <section id="about" className="relative overflow-hidden border-b border-[#e2ddd2] bg-gradient-to-b from-[#ffffff] to-[#faf8f4] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d7b25f] bg-[#f6eedb]/80 px-3.5 py-1 text-xs font-semibold text-[#7a5813]">
                <Scale className="h-3.5 w-3.5" />
                India-First Legal, Tax & Corporate Intelligence Ecosystem
              </div>

              <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#0b1b34] leading-[1.12]">
                One verifiable platform for the{" "}
                <span className="text-[#0e7c7b]">common citizen</span> and{" "}
                <span className="underline decoration-[#b88a2e] decoration-2 underline-offset-4">
                  every licensed practitioner
                </span>
                .
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#526075] max-w-2xl">
                <strong className="text-[#0b1b34]">Who we are & what we do:</strong>{" "}
                {BRAND_CONFIG.name} unites plain-language legal self-help (like guided{" "}
                <code className="rounded bg-[#efece4] px-1.5 py-0.5 text-sm font-mono text-[#0b1b34]">
                  e-Jagriti
                </code>{" "}
                consumer filings) with deterministic workflows for{" "}
                <strong className="text-[#172030]">
                  Law Firms, Individual Advocates, Chartered Accountants, and Company Secretaries
                </strong>
                —powered by bitemporal point-in-time statutes and zero-hallucination verification.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {user ? (
                  <Link
                    href="/workspace"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b1b34] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#142a4d]"
                  >
                    Open Your Workbench ({user.creditBalance} Credits)
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href={referralCode ? `/register?ref=${encodeURIComponent(referralCode)}` : "/register"}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0b1b34] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#142a4d]"
                    >
                      Register Free — Claim {BRAND_CONFIG.credits.signupWelcomeCredits} Credits
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={referralCode ? `/login?ref=${encodeURIComponent(referralCode)}` : "/login"}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#d6d0c4] bg-white px-5 py-3.5 text-sm font-semibold text-[#0b1b34] hover:bg-[#f2efe8]"
                    >
                      Sign In to Services
                    </Link>
                  </>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#e2ddd2] max-w-xl">
                <div>
                  <div className="font-serif-display text-2xl font-bold text-[#0b1b34]">5 Suites</div>
                  <div className="text-xs text-[#526075]">Tailored UI per customer role</div>
                </div>
                <div>
                  <div className="font-serif-display text-2xl font-bold text-[#0e7c7b]">100%</div>
                  <div className="text-xs text-[#526075]">Deterministic fee & tax rules</div>
                </div>
                <div>
                  <div className="font-serif-display text-2xl font-bold text-[#b88a2e]">Bitemporal</div>
                  <div className="text-xs text-[#526075]">SCD Type 2 laws & cases</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <QuickIntentTester
                isLoggedIn={Boolean(user)}
                referralCode={referralCode}
              />
            </div>
          </div>
        </section>

        {/* Three-Layer Architecture Summary */}
        <section className="mx-auto max-w-7xl px-4 py-14">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-serif-display text-3xl font-semibold text-[#0b1b34]">
              Three-Layer Architecture Connecting Citizens & Professionals
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#526075]">
              Built on one shared, citation-grounded knowledge backbone while strictly upholding Bar
              Council of India (Rule 36), ICAI, and ICSI professional ethics.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#e6f4f3] text-[#0e7c7b]">
                <FileSearch className="h-5 w-5" />
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0e7c7b]">
                Layer 1 · Launch Wedge
              </div>
              <h3 className="mt-1 font-serif-display text-xl font-semibold text-[#0b1b34]">
                Unified Legal & Regulatory Data Engine
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526075]">
                Dual plain-language and practitioner modes across IPC ↔ BNS, Income-tax 1961 ↔
                2025, CGST Sec 74A, live eCourts/e-Jagriti dockets, and SCD Type 2 law history.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#f6eedb] text-[#b88a2e]">
                <Scale className="h-5 w-5" />
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#8a6518]">
                Layer 2 · B2C Self-Help
              </div>
              <h3 className="mt-1 font-serif-display text-xl font-semibold text-[#0b1b34]">
                Citizen Consumer & Dispute Assistant
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526075]">
                Guided CPA 2019 triage, exact Rules 2020 fees, 15-day pre-litigation notices, and
                registry-ordered e-Jagriti PDF bundles (≤ 10 MB/file) in regional languages.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8edf5] text-[#0b1b34]">
                <Users className="h-5 w-5" />
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0b1b34]">
                Layer 3 · B2B & Compliant Handoff
              </div>
              <h3 className="mt-1 font-serif-display text-xl font-semibold text-[#0b1b34]">
                Practitioner Suite & Encrypted Case Rooms
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#526075]">
                Role-specific tools for Law Firms, Advocates, CAs & CSs plus a neutral directory
                (zero paid ranking or star ratings) with citizen-initiated brief handoffs.
              </p>
            </div>
          </div>
        </section>

        {/* 5 Customer Blueprints Interactive Showcase */}
        <section id="personas" className="border-y border-[#e2ddd2] bg-[#f3efe6]/60 py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="font-serif-display text-3xl font-semibold text-[#0b1b34]">
                  Purpose-Built Workspaces for All 5 Customer Segments
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#526075]">
                  Every customer segment gets dedicated deterministic rules, forms, and portals—never
                  a generic chat box.
                </p>
              </div>
              <Link
                href={user ? "/workspace" : "/register"}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e7c7b] hover:underline"
              >
                {user ? "Go to live workbenches" : "Sign up free to try all 5 workbenches"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <PersonaShowcase isLoggedIn={Boolean(user)} referralCode={referralCode} />
          </div>
        </section>

        {/* Freemium & Referral/Service Login Credit Economy */}
        <section id="credits" className="mx-auto max-w-7xl px-4 py-14">
          <div className="rounded-3xl border border-[#0b1b34] bg-[#0b1b34] p-8 sm:p-10 text-white shadow-lg">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#d7b25f]">
                  <Coins className="h-3.5 w-3.5" />
                  Freemium Access & Service-Login Credit Economy
                </div>
                <h2 className="font-serif-display text-3xl font-semibold leading-tight">
                  Start free on registration. Earn credits whenever someone logs in via your shared
                  service link.
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#cbd5e1]">
                  All Layer 1 statutory lookups and deterministic calculators are free once you
                  register. When you invite peers, clients, or colleagues—and they register or sign
                  into services through your link—you earn bonus credits to unlock paid filing
                  packets, SCN replies, e-Filing 3.0 compilers, and FC-4 compliance bundles.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href={user ? "/workspace?tab=credits" : "/register"}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#d7b25f] px-5 py-3 text-sm font-bold text-[#0b1b34] hover:bg-[#e4c377]"
                  >
                    {user ? "View Wallet & Copy Share Link" : "Register & Claim 100 Free Credits"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid gap-3">
                <div className="rounded-xl border border-white/15 bg-white/5 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">1. Register Free Account</div>
                    <div className="text-xs text-[#cbd5e1]">Unlocks all Layer 1 & free deterministic calculators</div>
                  </div>
                  <span className="rounded-lg bg-[#0e7c7b] px-3 py-1 text-xs font-bold tabular-nums">
                    +{BRAND_CONFIG.credits.signupWelcomeCredits} Credits
                  </span>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">2. Someone Logs In via Your Service Link</div>
                    <div className="text-xs text-[#cbd5e1]">Credited atomically in PostgreSQL ledger</div>
                  </div>
                  <span className="rounded-lg bg-[#d7b25f] text-[#0b1b34] px-3 py-1 text-xs font-bold tabular-nums">
                    +{BRAND_CONFIG.credits.referralLoginBonusCredits} Credits
                  </span>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">3. Spend on Paid Deliverable Packs</div>
                    <div className="text-xs text-[#cbd5e1]">e-Jagriti Pack (25), SCN Reply (20), FC-4 (20), e-Filing (30)</div>
                  </div>
                  <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold tabular-nums">
                    15–30 Cr
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Non-Functional Requirements Built Into the UI */}
        <section id="nfrs" className="border-t border-[#e2ddd2] bg-white py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-8 max-w-2xl">
              <h2 className="font-serif-display text-3xl font-semibold text-[#0b1b34]">
                Non-Functional Guarantees Engineered Into the UI
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#526075]">
                Compliance, determinism, temporal traceability, and data sovereignty are visible,
                interactive guarantees across every screen.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Cpu className="h-5 w-5 text-[#0e7c7b]" />
                <h3 className="font-semibold text-[#0b1b34]">
                  Build-Time Intelligence, Deterministic Runtime
                </h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Fees, limitations, DIN checks, and FCRA 20% caps execute in deterministic code.
                  Runtime AI only classifies intent and formats verified outputs.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Clock className="h-5 w-5 text-[#b88a2e]" />
                <h3 className="font-semibold text-[#0b1b34]">
                  Bitemporal SCD Type 2 Time-Travel
                </h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Query statutes, tax rates, saving clauses, and precedents by both{" "}
                  <strong>Valid Date</strong> and <strong>System Audit Timestamp</strong> via
                  PostgreSQL range indexes.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <ShieldCheck className="h-5 w-5 text-[#0b1b34]" />
                <h3 className="font-semibold text-[#0b1b34]">
                  India DPDP Act 2023 Controls in UI
                </h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Explicit registration consent ledger, <code>ap-south-1</code> residency badge,
                  zero model training isolation, 1-click JSON export, and instant account erasure.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Sparkles className="h-5 w-5 text-[#0e7c7b]" />
                <h3 className="font-semibold text-[#0b1b34]">
                  Continuous Intent-Gap Flywheel
                </h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Queries below the <code>0.70</code> threshold log DPDP-scrubbed telemetry to
                  trigger Build-Time Deep Agent PRs, Human Review, and Fast CI/CD promotion.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Lock className="h-5 w-5 text-[#b88a2e]" />
                <h3 className="font-semibold text-[#0b1b34]">
                  BCI / ICAI / ICSI Ethics Enforcement
                </h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Zero paid directory rankings, zero star ratings, and citizen-only Case Room
                  initiation—enforced at API serializer and UI layers.
                </p>
              </div>

              <div className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-5 space-y-2">
                <Database className="h-5 w-5 text-[#0b1b34]" />
                <h3 className="font-semibold text-[#0b1b34]">
                  Local PostgreSQL → Supabase Ready
                </h3>
                <p className="text-xs leading-relaxed text-[#526075]">
                  Standard PostgreSQL 18 migrations in <code>supabase/migrations/</code> with UUID
                  identities and RLS templates—move to Supabase by changing{" "}
                  <code>DATABASE_URL</code>.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e2ddd2] bg-[#faf8f4] py-8 px-4 text-xs text-[#526075]">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <strong className="text-[#0b1b34]">{BRAND_CONFIG.name}</strong> · Informational legal,
            tax & corporate intelligence POC (not a substitute for licensed legal counsel).
          </div>
          <div className="flex items-center gap-4">
            <span>
              DB Status:{" "}
              <strong className={dbHealth.connected ? "text-emerald-700" : "text-amber-700"}>
                {dbHealth.connected
                  ? dbHealth.schemaReady
                    ? `Connected (${dbHealth.latencyMs} ms)`
                    : "Connected (Run npm run db:migrate)"
                  : "Not Connected (Set DATABASE_URL)"}
              </strong>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
