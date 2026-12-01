"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  Download,
  FileCheck2,
  LogOut,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BRAND_CONFIG, PERSONA_META, type PersonaCode } from "@/config/brand";
import type { SessionUser } from "@/lib/auth";

interface LedgerRow {
  id: string;
  delta: number;
  balance_after: number;
  tx_type: string;
  service_code: string | null;
  description: string;
  created_at: string;
}

interface ExecutionRow {
  id: string;
  service_code: string;
  service_title: string;
  credits_spent: number;
  deterministic_output: Record<string, unknown>;
  grounded_summary: string;
  source_refs_json: string[];
  latency_ms: number;
  created_at: string;
}

interface ConsentRow {
  id: string;
  consent_version: string;
  purpose: string;
  granted: boolean;
  created_at: string;
}

interface AuditRow {
  id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

interface GapRow {
  id: string;
  customer_segment: string;
  sanitized_query_summary: string;
  top_detected_intent: string;
  confidence_score: string;
  threshold_applied: string;
  gap_type: string;
  review_status: string;
  created_at: string;
}

type TabKey = "workbench" | "bitemporal" | "flywheel" | "credits" | "trust";

export function WorkspaceClient({
  initialUser,
  initialPersona,
  initialTab,
}: {
  initialUser: SessionUser;
  initialPersona: PersonaCode;
  initialTab: TabKey;
}) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser>(initialUser);
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [persona, setPersona] = useState<PersonaCode>(initialPersona);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  // Account telemetry state
  const [referralStats, setReferralStats] = useState({ totalInvites: 0, totalCreditsEarned: 0 });
  const [creditLedger, setCreditLedger] = useState<LedgerRow[]>([]);
  const [executions, setExecutions] = useState<ExecutionRow[]>([]);
  const [consents, setConsents] = useState<ConsentRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [gapEvents, setGapEvents] = useState<GapRow[]>([]);

  // Workbench inputs per persona
  const [citizenInput, setCitizenInput] = useState({
    causeOfActionDate: "2025-04-10",
    considerationInr: 185000,
    pincode: "500081",
    category: "INSURANCE_REJECTION",
  });
  const [advocateInput, setAdvocateInput] = useState({
    offenceDate: "2024-05-15",
    firDate: "2024-07-12",
    chequeDishonourMemoDate: "2026-11-10",
  });
  const [lawFirmInput, setLawFirmInput] = useState({
    summonsServedDate: "2026-10-15",
    urgentInterimRelief: false,
    mediationCompleted: true,
  });
  const [caInput, setCaInput] = useState({
    periodStartYear: 2024,
    taxDomain: "GST" as "GST" | "INCOME_TAX",
    hasValidDin: false,
    disputedTaxInr: 1200000,
  });
  const [csInput, setCsInput] = useState({
    foreignReceiptsInr: 5000000,
    adminExpenseInr: 850000,
    plannedSubGrantInr: 0,
    paidUpCapitalCr: 60,
    turnoverCr: 180,
  });

  const [execLoading, setExecLoading] = useState(false);
  const [execError, setExecError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<{
    serviceCode: string;
    creditsSpent: number;
    latencyMs: number;
    groundedSummary: string;
    sourceRefs: string[];
    deterministicOutput: Record<string, unknown>;
  } | null>(null);

  // Bitemporal state
  const [btValidAt, setBtValidAt] = useState("2024-06-15");
  const [btSystemAt, setBtSystemAt] = useState("2026-12-01T12:00:00Z");
  const [btSectionKey, setBtSectionKey] = useState("ALL");
  const [btResult, setBtResult] = useState<{
    statutes: Array<Record<string, unknown>>;
    cases: Array<Record<string, unknown>>;
  } | null>(null);

  // Flywheel test state
  const [fwQuery, setFwQuery] = useState(
    "Cross-border crypto DAO treasury taxation under Indian FEMA and VDA rules"
  );
  const [fwResult, setFwResult] = useState<Record<string, unknown> | null>(null);

  async function refreshAccount() {
    const res = await fetch("/api/me");
    if (!res.ok) return;
    const data = await res.json();
    if (data.user) setUser(data.user);
    setReferralStats(data.referralStats || { totalInvites: 0, totalCreditsEarned: 0 });
    setCreditLedger(data.creditLedger || []);
    setExecutions(data.serviceExecutions || []);
    setConsents(data.dpdpConsents || []);
    setAuditLogs(data.auditLogs || []);
    setGapEvents(data.intentGapEvents || []);
  }

  async function runBitemporalQuery() {
    const qs = new URLSearchParams({
      validAt: btValidAt,
      systemAt: btSystemAt,
      sectionKey: btSectionKey,
    });
    const res = await fetch(`/api/bitemporal/query?${qs.toString()}`);
    if (res.ok) {
      setBtResult(await res.json());
    }
  }

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      const [meRes, btRes] = await Promise.all([
        fetch("/api/me"),
        fetch("/api/bitemporal/query?validAt=2024-06-15&systemAt=2026-12-01T12%3A00%3A00Z&sectionKey=ALL"),
      ]);
      if (!active) return;
      if (meRes.ok) {
        const data = await meRes.json();
        if (data.user) setUser(data.user);
        setReferralStats(data.referralStats || { totalInvites: 0, totalCreditsEarned: 0 });
        setCreditLedger(data.creditLedger || []);
        setExecutions(data.serviceExecutions || []);
        setConsents(data.dpdpConsents || []);
        setAuditLogs(data.auditLogs || []);
        setGapEvents(data.intentGapEvents || []);
      }
      if (btRes.ok) {
        setBtResult(await btRes.json());
      }
    }
    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  async function executeService(serviceCode: string, input: Record<string, unknown>) {
    setExecLoading(true);
    setExecError(null);
    try {
      const res = await fetch("/api/services/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceCode, input }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExecError(data.error || "Execution failed.");
        return;
      }
      setLatestResult({
        serviceCode,
        creditsSpent: data.creditsSpent,
        latencyMs: data.latencyMs,
        groundedSummary: data.groundedSummary,
        sourceRefs: data.sourceRefs || [],
        deterministicOutput: data.deterministicOutput || {},
      });
      setUser((prev) => ({ ...prev, creditBalance: data.creditBalance }));
      await refreshAccount();
    } finally {
      setExecLoading(false);
    }
  }

  async function handleFlywheelTest(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/intent-gap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: fwQuery,
        customerSegment: persona,
        notifyUser: true,
      }),
    });
    if (res.ok) {
      setFwResult(await res.json());
      await refreshAccount();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleEraseAccount() {
    if (!window.confirm("DPDP Right to Erasure: Permanently erase your profile, ledger, and execution history?")) {
      return;
    }
    const res = await fetch("/api/me", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  }

  function copyLink(path: string, label: string) {
    const full = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    void navigator.clipboard.writeText(full);
    setCopiedMsg(`Copied ${label}`);
    setTimeout(() => setCopiedMsg(null), 2500);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      {/* Top User & NFR Status Card */}
      <div className="rounded-2xl border border-[#e2ddd2] bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#0e7c7b] font-semibold">
            <ShieldCheck className="h-4 w-4" />
            <span>Authenticated Session · Residency: {user.dataResidencyRegion}</span>
            <span className="text-[#526075]">· DPDP Consent v{user.dpdpConsentVersion}</span>
          </div>
          <h1 className="mt-1 font-serif-display text-2xl font-semibold text-[#0b1b34]">
            Welcome, {user.fullName}
          </h1>
          <div className="text-xs text-[#526075]">
            {user.email} · Default Role:{" "}
            <strong className="text-[#0b1b34]">{PERSONA_META[user.personaCode].label}</strong> ·
            Referral Code: <span className="font-mono font-bold">{user.referralCode}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-[#d7b25f] bg-[#f6eedb] px-4 py-2 text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a6518]">
              Credit Wallet
            </div>
            <div className="flex items-center gap-1.5 text-lg font-bold text-[#0b1b34] tabular-nums">
              <Coins className="h-4 w-4 text-[#b88a2e]" />
              {user.creditBalance} Credits
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6d0c4] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#172030] hover:bg-[#faf8f4]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Workspace Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#e2ddd2] pb-3">
        {(
          [
            ["workbench", "5-Persona Workbenches"],
            ["bitemporal", "Bitemporal SCD Type 2 Time-Travel"],
            ["flywheel", "Intent-Gap Flywheel"],
            ["credits", `Credits & Service Share (${user.creditBalance})`],
            ["trust", "NFRs, DPDP Privacy & Audit Log"],
          ] as Array<[TabKey, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              tab === key
                ? "bg-[#0b1b34] text-white"
                : "bg-white border border-[#e2ddd2] text-[#172030] hover:bg-[#f3efe6]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: 5-PERSONA DETERMINISTIC WORKBENCHES */}
      {tab === "workbench" && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {(["CITIZEN", "SOLO_ADVOCATE", "LAW_FIRM", "CA", "CS"] as PersonaCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setPersona(code);
                  setLatestResult(null);
                  setExecError(null);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
                  persona === code
                    ? "border-[#0e7c7b] bg-[#e6f4f3] text-[#0e7c7b]"
                    : "border-[#e2ddd2] bg-white text-[#526075] hover:text-[#0b1b34]"
                }`}
              >
                {PERSONA_META[code].label}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#0e7c7b]">
                  Deterministic Workbench · Zero LLM Math
                </div>
                <h2 className="mt-1 font-serif-display text-2xl font-semibold text-[#0b1b34]">
                  {PERSONA_META[persona].label}
                </h2>
                <p className="mt-1 text-xs text-[#526075]">{PERSONA_META[persona].summary}</p>
              </div>

              {persona === "CITIZEN" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Cause of Action Date</span>
                      <input
                        type="date"
                        value={citizenInput.causeOfActionDate}
                        onChange={(e) =>
                          setCitizenInput({ ...citizenInput, causeOfActionDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Consideration Paid (INR)</span>
                      <input
                        type="number"
                        value={citizenInput.considerationInr}
                        onChange={(e) =>
                          setCitizenInput({
                            ...citizenInput,
                            considerationInr: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Complainant PIN Code</span>
                      <input
                        type="text"
                        value={citizenInput.pincode}
                        onChange={(e) =>
                          setCitizenInput({ ...citizenInput, pincode: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Dispute Category</span>
                      <select
                        value={citizenInput.category}
                        onChange={(e) =>
                          setCitizenInput({ ...citizenInput, category: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      >
                        <option value="INSURANCE_REJECTION">Insurance Claim Rejection</option>
                        <option value="ECOMMERCE_DEFECT">E-Commerce / Defective Product</option>
                        <option value="REAL_ESTATE">Builder Delay</option>
                        <option value="MEDICAL_NEGLIGENCE">Medical Negligence</option>
                      </select>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CITIZEN_EJAGRITI_TRIAGE", citizenInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Run Free Triage & Fee Check (0 Cr)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CITIZEN_EJAGRITI_PACKET", citizenInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Generate e-Jagriti Filing Pack (25 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "SOLO_ADVOCATE" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Date of Alleged Offence</span>
                      <input
                        type="date"
                        value={advocateInput.offenceDate}
                        onChange={(e) =>
                          setAdvocateInput({ ...advocateInput, offenceDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Date of FIR Registration</span>
                      <input
                        type="date"
                        value={advocateInput.firDate}
                        onChange={(e) =>
                          setAdvocateInput({ ...advocateInput, firDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="font-semibold text-[#172030]">
                      Sec 138 Cheque Dishonour Memo Date
                    </span>
                    <input
                      type="date"
                      value={advocateInput.chequeDishonourMemoDate}
                      onChange={(e) =>
                        setAdvocateInput({
                          ...advocateInput,
                          chequeDishonourMemoDate: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() =>
                        void executeService("ADVOCATE_BNSS531_RESOLVER", advocateInput)
                      }
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Resolve BNSS Sec 531 & Sec 138 (0 Cr)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("ADVOCATE_PLEADING_PACK", advocateInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Generate Bilingual Pleading Pack (15 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "LAW_FIRM" && (
                <div className="space-y-3 text-xs">
                  <label className="block">
                    <span className="font-semibold text-[#172030]">
                      Commercial Suit Summons Service Date
                    </span>
                    <input
                      type="date"
                      value={lawFirmInput.summonsServedDate}
                      onChange={(e) =>
                        setLawFirmInput({ ...lawFirmInput, summonsServedDate: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                    />
                  </label>
                  <div className="flex flex-wrap gap-4 pt-1">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={lawFirmInput.mediationCompleted}
                        onChange={(e) =>
                          setLawFirmInput({
                            ...lawFirmInput,
                            mediationCompleted: e.target.checked,
                          })
                        }
                      />
                      <span>Sec 12A Mediation Completed</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={lawFirmInput.urgentInterimRelief}
                        onChange={(e) =>
                          setLawFirmInput({
                            ...lawFirmInput,
                            urgentInterimRelief: e.target.checked,
                          })
                        }
                      />
                      <span>Urgent Interim Relief Pleaded</span>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("LAWFIRM_COMMERCIAL_SLA", lawFirmInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Check 120-Day Forfeiture Lock (0 Cr)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() =>
                        void executeService("LAWFIRM_EFILING3_COMPILER", lawFirmInput)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Generate e-Filing 3.0 Spec Pack (30 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "CA" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Tax Domain</span>
                      <select
                        value={caInput.taxDomain}
                        onChange={(e) =>
                          setCaInput({
                            ...caInput,
                            taxDomain: e.target.value as "GST" | "INCOME_TAX",
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      >
                        <option value="GST">GST (Sec 73/74 vs Sec 74A)</option>
                        <option value="INCOME_TAX">Income Tax (1961 vs 2025 Act)</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">
                        FY / Tax Year Start (e.g. 2024 or 2026)
                      </span>
                      <input
                        type="number"
                        value={caInput.periodStartYear}
                        onChange={(e) =>
                          setCaInput({ ...caInput, periodStartYear: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 items-end">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Disputed Tax (INR)</span>
                      <input
                        type="number"
                        value={caInput.disputedTaxInr}
                        onChange={(e) =>
                          setCaInput({ ...caInput, disputedTaxInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="flex items-center gap-2 pb-2">
                      <input
                        type="checkbox"
                        checked={caInput.hasValidDin}
                        onChange={(e) => setCaInput({ ...caInput, hasValidDin: e.target.checked })}
                      />
                      <span>Notice Contains Valid DIN</span>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CA_TAX_DIN_ROUTER", caInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Run Tax Regime & DIN Check (0 Cr)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CA_SCN_REPLY_PACK", caInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Generate SCN Reply & Pre-Deposit Pack (20 Cr)
                    </button>
                  </div>
                </div>
              )}

              {persona === "CS" && (
                <div className="space-y-3 text-xs">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Foreign Receipts (INR)</span>
                      <input
                        type="number"
                        value={csInput.foreignReceiptsInr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, foreignReceiptsInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Admin Spend (INR)</span>
                      <input
                        type="number"
                        value={csInput.adminExpenseInr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, adminExpenseInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Planned Sub-Grant (INR)</span>
                      <input
                        type="number"
                        value={csInput.plannedSubGrantInr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, plannedSubGrantInr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Paid-Up Capital (INR Cr)</span>
                      <input
                        type="number"
                        value={csInput.paidUpCapitalCr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, paidUpCapitalCr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-[#172030]">Annual Turnover (INR Cr)</span>
                      <input
                        type="number"
                        value={csInput.turnoverCr}
                        onChange={(e) =>
                          setCsInput({ ...csInput, turnoverCr: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CS_FCRA_THRESHOLD_AUDIT", csInput)}
                      className="rounded-xl border border-[#0b1b34] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b1b34] hover:bg-[#faf8f4]"
                    >
                      Audit FCRA 20% Cap & MCA (0 Cr)
                    </button>
                    <button
                      type="button"
                      disabled={execLoading}
                      onClick={() => void executeService("CS_SEBI_FC4_PACK", csInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#d7b25f]" />
                      Generate FC-4, SDD & MCA Pack (20 Cr)
                    </button>
                  </div>
                </div>
              )}

              {execError && (
                <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
                  {execError}
                </div>
              )}
            </div>

            {/* Output Panel */}
            <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-[#f0ece3] pb-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0b1b34]">
                  <FileCheck2 className="h-4 w-4 text-[#0e7c7b]" />
                  Verified Deterministic Output
                </div>
                {latestResult && (
                  <span className="text-[11px] font-mono text-[#526075]">
                    {latestResult.latencyMs} ms · {latestResult.creditsSpent} Cr spent
                  </span>
                )}
              </div>

              {latestResult ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-[#0b1b34]">
                    <div className="font-semibold flex items-center gap-1.5 text-emerald-800 mb-1">
                      <CheckCircle2 className="h-4 w-4" />
                      Grounded Summary (Verification Critic Passed)
                    </div>
                    {latestResult.groundedSummary}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {latestResult.sourceRefs.map((ref) => (
                      <span
                        key={ref}
                        className="rounded-md border border-[#d6d0c4] bg-[#faf8f4] px-2 py-0.5 text-[11px] font-mono text-[#0b1b34]"
                      >
                        source_ref: {ref}
                      </span>
                    ))}
                  </div>

                  <pre className="max-h-80 overflow-auto rounded-xl bg-[#0b1b34] p-4 text-xs text-[#e8e2d5] font-mono">
                    {JSON.stringify(latestResult.deterministicOutput, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="py-16 text-center text-xs text-[#526075]">
                  Select inputs on the left and run a free deterministic check (`0 Cr`) or spend
                  credits to generate a complete compliance/filing packet stored in PostgreSQL.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BITEMPORAL SCD TYPE 2 TIME-TRAVEL */}
      {tab === "bitemporal" && (
        <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0ece3] pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b88a2e]">
                <Clock className="h-4 w-4" />
                PostgreSQL Bitemporal SCD Type 2 Warehouse
              </div>
              <h2 className="mt-1 font-serif-display text-2xl font-semibold text-[#0b1b34]">
                Point-in-Time Statutes, Retrospective Amendments & Case History
              </h2>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4 items-end text-xs">
            <label className="block">
              <span className="font-semibold text-[#172030]">Valid Anchor Date</span>
              <input
                type="date"
                value={btValidAt}
                onChange={(e) => setBtValidAt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#172030]">System Audit Timestamp</span>
              <input
                type="text"
                value={btSystemAt}
                onChange={(e) => setBtSystemAt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm font-mono"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#172030]">Domain Key</span>
              <select
                value={btSectionKey}
                onChange={(e) => setBtSectionKey(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d6d0c4] bg-[#faf8f4] px-3 py-2 text-sm"
              >
                <option value="ALL">All Domains</option>
                <option value="IN_CRIM_CHEATING">Criminal (IPC 420 vs BNS 318)</option>
                <option value="IN_IT_SEARCH">Income Tax (1961 Sec 132 vs 2025 Sec 247)</option>
                <option value="IN_GST_DEMAND">GST (Sec 73/74 vs Sec 74A)</option>
                <option value="IN_FCRA_ADMIN_CAP">FCRA (50% vs 20% Admin Cap)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => void runBitemporalQuery()}
              className="rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
            >
              Query Bitemporal Snapshot
            </button>
          </div>

          {btResult && (
            <div className="grid gap-4 md:grid-cols-2">
              {btResult.statutes.map((row) => (
                <div
                  key={String(row.version_id)}
                  className="rounded-xl border border-[#e2ddd2] bg-[#faf8f4] p-4 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0b1b34]">
                      {String(row.statute_code)} § {String(row.section_number)}
                    </span>
                    <div className="flex gap-1.5">
                      {Boolean(row.retrospective_flag) && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                          RETROSPECTIVE
                        </span>
                      )}
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">
                        {String(row.judicial_validity_status)}
                      </span>
                    </div>
                  </div>
                  <div className="font-semibold text-[#172030]">{String(row.title)}</div>
                  <p className="text-[#526075]">{String(row.plain_language_summary)}</p>
                  <div className="font-mono text-[11px] text-[#526075]">
                    valid: {String(row.effective_period)} · anchor: {String(row.applicability_anchor)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INTENT-GAP FLYWHEEL */}
      {tab === "flywheel" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0e7c7b]">
              <Sparkles className="h-4 w-4" />
              Continuous Intent-Gap → Build-Time Deep Agent Flywheel
            </div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#0b1b34]">
              Test Runtime Confidence Gate (&lt; 0.70 Threshold)
            </h2>
            <p className="text-xs text-[#526075]">
              When confidence falls below 0.70 or a deterministic tool is missing, the query is
              PII-scrubbed and logged to PostgreSQL <code>intent_gap_events</code> to trigger a
              Build-Time Deep Agent PR + Mandatory Human Review + Fast CI/CD promotion.
            </p>
            <form onSubmit={handleFlywheelTest} className="space-y-3">
              <textarea
                rows={3}
                value={fwQuery}
                onChange={(e) => setFwQuery(e.target.value)}
                className="w-full rounded-xl border border-[#d6d0c4] bg-[#faf8f4] p-3 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
              >
                Evaluate Intent & Log Gap if &lt; 0.70
              </button>
            </form>
            {fwResult && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs space-y-1">
                <div className="font-semibold text-[#0b1b34] flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  {String(fwResult.flywheelAction)}
                </div>
                <div>{String(fwResult.previewSummary)}</div>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-3">
            <h3 className="font-semibold text-sm text-[#0b1b34]">
              Logged Gap Telemetry (<code>intent_gap_events</code>)
            </h3>
            <div className="space-y-2 max-h-80 overflow-auto">
              {gapEvents.length === 0 ? (
                <div className="text-xs text-[#526075]">No gap events logged yet.</div>
              ) : (
                gapEvents.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-3 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="font-bold text-[#0b1b34]">{g.gap_type}</span>
                      <span>
                        conf={g.confidence_score} / {g.threshold_applied} · {g.review_status}
                      </span>
                    </div>
                    <div className="text-[#172030]">{g.sanitized_query_summary}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CREDITS & REFERRALS */}
      {tab === "credits" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#0b1b34] bg-[#0b1b34] p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#d7b25f]">
                Earn +{BRAND_CONFIG.credits.referralLoginBonusCredits} Credits per Invited Login
              </div>
              <h2 className="font-serif-display text-2xl font-semibold">
                Share Your Service Link to Earn Credits
              </h2>
              <p className="text-xs text-[#cbd5e1]">
                Invited logins so far: <strong>{referralStats.totalInvites}</strong> · Referral
                credits earned: <strong>{referralStats.totalCreditsEarned}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyLink(`/?ref=${user.referralCode}`, "Homepage Service Link")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#d7b25f] px-4 py-2.5 text-xs font-bold text-[#0b1b34]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Homepage Share Link
              </button>
              <button
                type="button"
                onClick={() =>
                  copyLink(
                    `/login?ref=${user.referralCode}&service=WORKSPACE`,
                    "Service Login Link"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/25"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Service Login Link
              </button>
              {copiedMsg && (
                <span className="self-center text-xs font-semibold text-emerald-300">
                  {copiedMsg}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-sm text-[#0b1b34] mb-3">
                Credit Wallet Ledger (<code>credit_ledger</code>)
              </h3>
              <div className="space-y-2 max-h-80 overflow-auto">
                {creditLedger.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#e2ddd2] bg-[#faf8f4] px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#0b1b34]">{row.description}</div>
                      <div className="text-[11px] font-mono text-[#526075]">
                        {row.tx_type} · {new Date(row.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <div
                        className={`font-bold ${
                          row.delta >= 0 ? "text-emerald-700" : "text-red-700"
                        }`}
                      >
                        {row.delta >= 0 ? `+${row.delta}` : row.delta}
                      </div>
                      <div className="text-[11px] text-[#526075]">Bal: {row.balance_after}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-sm text-[#0b1b34] mb-3">
                Service Execution Receipts (<code>service_executions</code>)
              </h3>
              <div className="space-y-2 max-h-80 overflow-auto">
                {executions.length === 0 ? (
                  <div className="text-xs text-[#526075]">No deterministic runs logged yet.</div>
                ) : (
                  executions.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-semibold text-[#0b1b34]">
                        <span>{ex.service_title}</span>
                        <span className="tabular-nums">{ex.credits_spent} Cr</span>
                      </div>
                      <div className="text-[#526075]">{ex.grounded_summary}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: NFRs, DPDP PRIVACY & AUDIT LOG */}
      {tab === "trust" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#0b1b34]">
              India DPDP Act, 2023 User Controls
            </h2>
            <p className="text-xs text-[#526075]">
              All records reside in <strong>{user.dataResidencyRegion}</strong> with zero
              foundation-model training isolation. Exercise your statutory access and erasure rights
              below:
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/me/export"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1b34] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142a4d]"
              >
                <Download className="h-3.5 w-3.5" />
                Export My Data (JSON)
              </a>
              <button
                type="button"
                onClick={handleEraseAccount}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Erase Account (DPDP Cascade)
              </button>
            </div>
            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold text-[#0b1b34]">Consent Ledger</div>
              {consents.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-2.5 text-[11px] font-mono"
                >
                  v{c.consent_version} · {c.purpose} · granted={String(c.granted)}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#e2ddd2] bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-sm text-[#0b1b34] mb-3">
              Immutable Activity Audit Log (<code>audit_logs</code>)
            </h3>
            <div className="space-y-2 max-h-96 overflow-auto">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-[#e2ddd2] bg-[#faf8f4] p-3 text-xs flex justify-between gap-2"
                >
                  <div>
                    <span className="font-mono font-bold text-[#0b1b34]">{log.action}</span>
                    <div className="text-[11px] text-[#526075]">
                      {log.resource_type} · {JSON.stringify(log.metadata_json)}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[#526075] shrink-0">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
