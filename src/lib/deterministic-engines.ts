import type { PersonaCode } from "@/config/brand";
import { BRAND_CONFIG } from "@/config/brand";

export interface DeterministicResult {
  deterministicOutput: Record<string, unknown>;
  groundedSummary: string;
  sourceRefs: string[];
}

function addDays(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function addYears(isoDate: string, years: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCFullYear(dt.getUTCFullYear() + years);
  return dt.toISOString().slice(0, 10);
}

function daysBetween(startIso: string, endIso: string): number {
  const a = new Date(`${startIso}T00:00:00Z`).getTime();
  const b = new Date(`${endIso}T00:00:00Z`).getTime();
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

// 1. Common Citizen: CPA 2019 & e-Jagriti Deterministic Engine
export function runCitizenEjagriti(input: {
  causeOfActionDate: string;
  considerationInr: number;
  pincode: string;
  category: string;
  includeFilingPack?: boolean;
}): DeterministicResult {
  const today = new Date().toISOString().slice(0, 10);
  const deadline = addYears(input.causeOfActionDate, 2);
  const daysRemaining = daysBetween(today, deadline);
  const limitationStatus = daysRemaining >= 0 ? "ELIGIBLE" : "TIME_BARRED_CONDONATION_REQUIRED";

  let forum: "DCDRC" | "SCDRC" | "NCDRC" = "DCDRC";
  let forumLabel = "District Consumer Disputes Redressal Commission (DCDRC)";
  if (input.considerationInr > 20_000_000) {
    forum = "NCDRC";
    forumLabel = "National Consumer Disputes Redressal Commission (NCDRC)";
  } else if (input.considerationInr > 5_000_000) {
    forum = "SCDRC";
    forumLabel = "State Consumer Disputes Redressal Commission (SCDRC)";
  }

  let statutoryFeeInr = 0;
  const c = input.considerationInr;
  if (c <= 500_000) statutoryFeeInr = 0;
  else if (c <= 1_000_000) statutoryFeeInr = 200;
  else if (c <= 2_000_000) statutoryFeeInr = 400;
  else if (c <= 5_000_000) statutoryFeeInr = 1000;
  else if (c <= 10_000_000) statutoryFeeInr = 2000;
  else if (c <= 20_000_000) statutoryFeeInr = 2500;
  else statutoryFeeInr = 3000;

  const complexityFlag =
    input.considerationInr > 5_000_000 || input.category === "MEDICAL_NEGLIGENCE"
      ? "CONSIDER_PROFESSIONAL_HANDOFF"
      : "DIY_SUITABLE";

  const output: Record<string, unknown> = {
    limitationStatus,
    limitationDeadline: deadline,
    daysRemaining,
    forum,
    forumLabel,
    jurisdictionRule: "Value of goods/services paid as consideration (CPA 2019 Sec 34/47/58)",
    territorialBasis: `PIN ${input.pincode} (Complainant residence/workplace u/s 34(2))`,
    statutoryFeeInr,
    complexityFlag,
    requiresCondonationIA: limitationStatus !== "ELIGIBLE",
  };

  if (input.includeFilingPack) {
    output.ejagritiUploadChecklist = [
      "1. Index (synchronized global pagination)",
      "2. Proforma for Filing CC",
      "3. Synopsis with List of Dates & Events",
      "4. Memo of Parties (Complainant + Opposite Parties)",
      "5. Consumer Complaint + Sworn Notarized Affidavit",
      "6. Marked Annexures PDF (A-1, A-2... strictly <= 10 MB per PDF)",
      ...(limitationStatus !== "ELIGIBLE"
        ? ["7. Interlocutory Application: Condonation of Delay u/s 69(2)"]
        : []),
    ];
    output.preLitigationSteps = [
      "Send 15-day formal Demand Notice via Registered Post AD & Grievance Email",
      "Optionally log National Consumer Helpline (NCH 1915) docket prior to filing",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `CPA 2019 Deterministic Triage: Consideration INR ${input.considerationInr.toLocaleString("en-IN")} routes to ${forum} with statutory fee INR ${statutoryFeeInr}. Limitation status u/s 69 is ${limitationStatus} (deadline ${deadline}).`,
    sourceRefs: [
      "CPA_2019_SEC_34_69",
      "CPA_RULES_2020_FEE_SCHEDULE",
      "EJAGRITI_PORTAL_SPEC_2025",
    ],
  };
}

// 2. Individual Advocate: BNSS Sec 531 Saving Clause + Sec 138 30-15-30 Shield
export function runAdvocateBnssResolver(input: {
  offenceDate: string;
  firDate: string;
  chequeDishonourMemoDate?: string;
  includeDraftPack?: boolean;
}): DeterministicResult {
  const cutoff = "2024-07-01";
  const offencePreCutoff = input.offenceDate < cutoff;
  const firPreCutoff = input.firDate < cutoff;

  const substantiveCode = offencePreCutoff ? "IPC_1860 (saved u/Art. 20(1) & BNS Sec 358)" : "BNS_2023";
  const proceduralCode = firPreCutoff
    ? "CrPC_1973 (saved u/BNSS Sec 531(2)(a))"
    : "BNSS_2023 (with HC divergence alert if offence pre-dates 2024-07-01)";

  const sec138Schedule = input.chequeDishonourMemoDate
    ? {
        memoReceivedDate: input.chequeDishonourMemoDate,
        demandNoticeDeadline: addDays(input.chequeDishonourMemoDate, 30),
        note: "30 days from bank Return Memo to send written Demand Notice; 15 days cure after receipt; 30 days thereafter to file Magistrate complaint.",
      }
    : null;

  const output: Record<string, unknown> = {
    cutoffDate: cutoff,
    substantiveCode,
    proceduralCode,
    evidenceAct: firPreCutoff ? "Indian Evidence Act, 1872" : "Bharatiya Sakshya Adhiniyam, 2023",
    sec138Schedule,
  };

  if (input.includeDraftPack) {
    output.bilingualTemplateBlocks = [
      "Memo of Parties & Jurisdictional Averment",
      `Applicable Code Header (${substantiveCode} / ${proceduralCode})`,
      "Chronological Cause-of-Action & Statutory Compliance Paragraphs",
      "Verification & Affidavit (English + Regional Option)",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `Transition Analysis: Substantive offence governed by ${substantiveCode}; procedure governed by ${proceduralCode}.`,
    sourceRefs: ["BNSS_2023_SEC_531", "BNS_2023_SEC_358", "CONST_ART_20_1", "NI_ACT_SEC_138"],
  };
}

// 3. Law Firm: Commercial Courts 120-Day Forfeiture + e-Filing 3.0
export function runLawFirmCommercialSla(input: {
  summonsServedDate: string;
  urgentInterimRelief: boolean;
  mediationCompleted: boolean;
  includeEfilingPack?: boolean;
}): DeterministicResult {
  const today = new Date().toISOString().slice(0, 10);
  const baseline30 = addDays(input.summonsServedDate, 30);
  const absolute120 = addDays(input.summonsServedDate, 120);
  const daysToForfeiture = daysBetween(today, absolute120);

  const sec12aStatus =
    input.urgentInterimRelief || input.mediationCompleted
      ? "COMPLIANT"
      : "BLOCKED_MANDATORY_12A_MEDIATION";

  const wsStatus =
    daysToForfeiture < 0
      ? "FORFEITED_ORDER_VIII_RULE_10_RISK"
      : daysBetween(today, baseline30) >= 0
      ? "WITHIN_30_DAY_BASELINE"
      : "EXTENDED_COSTS_WINDOW_UP_TO_120_DAYS";

  const output: Record<string, unknown> = {
    sec12aStatus,
    baseline30DayDate: baseline30,
    absolute120DayForfeitureDate: absolute120,
    daysToForfeiture,
    wsStatus,
  };

  if (input.includeEfilingPack) {
    output.efiling3Blueprint = {
      paperSize: "A4 Searchable PDF with OCR layer",
      maxFileSizeMb: "50 MB (e-Filing 3.0) / 25 MB (Supreme Court & Appellate)",
      bookmarkHierarchy: [
        "1. Index",
        "2. Synopsis & List of Dates",
        "3. Main Petition / Written Statement",
        "4. Vakalatnama & Enrollment Verification",
        "5. Notarized Affidavit & Statement of Truth",
        "6. Sequential Annexures (P-1...)",
      ],
      metadataChecks: ["Strip MS Word comments/track changes", "Remove PDF owner passwords"],
    };
  }

  return {
    deterministicOutput: output,
    groundedSummary: `Commercial Suit SLA: Sec 12A status is ${sec12aStatus}. Written Statement absolute 120-day forfeiture falls on ${absolute120} (${wsStatus}).`,
    sourceRefs: ["COMM_COURTS_SEC_12A", "SC_PATIL_AUTOMATION_2022", "SC_SCG_CONTRACTS_2019"],
  };
}

// 4. CA: Income-tax 1961 vs 2025 + GST Sec 74A + DIN Check
export function runCaTaxDinRouter(input: {
  periodStartYear: number;
  taxDomain: "INCOME_TAX" | "GST";
  hasValidDin: boolean;
  disputedTaxInr: number;
  includeScnReplyPack?: boolean;
}): DeterministicResult {
  const isIncomeTax2025 = input.taxDomain === "INCOME_TAX" && input.periodStartYear >= 2026;
  const isGstSec74A = input.taxDomain === "GST" && input.periodStartYear >= 2024;

  const governingRegime =
    input.taxDomain === "INCOME_TAX"
      ? isIncomeTax2025
        ? "Income-tax Act, 2025 (Tax Year framework; 536 sections)"
        : "Income-tax Act, 1961 (Previous/Assessment Year framework; 819 sections)"
      : isGstSec74A
      ? "CGST Act Section 74A (Unified demand; 42-month SCN / 12-month order window)"
      : "CGST Act Section 73 / 74 (Legacy non-fraud vs fraud demand regime)";

  const dinStatus = input.hasValidDin
    ? "VALID_DIN_PRESENT"
    : "DEFECTIVE_NON_EST_NO_DIN (Challenge validity u/CBDT Circular 19/2019 & Brandix)";

  const firstAppealPreDepositInr =
    input.taxDomain === "GST" ? Math.round(input.disputedTaxInr * 0.1) : Math.round(input.disputedTaxInr * 0.2);
  const gstatPreDepositInr =
    input.taxDomain === "GST" ? Math.round(input.disputedTaxInr * 0.2) : 0;

  const output: Record<string, unknown> = {
    governingRegime,
    dinStatus,
    firstAppealPreDepositInr,
    gstatPreDepositInr,
    crosswalkHint:
      input.taxDomain === "INCOME_TAX"
        ? "IT Act 1961 Sec 132 -> IT Act 2025 Sec 247 | Sec 4 -> Sec 2 | Sec 133 -> Sec 252"
        : "CGST Sec 73/74 merged into Sec 74A from FY 2024-25 onwards",
  };

  if (input.includeScnReplyPack) {
    output.replyStructure = [
      input.hasValidDin
        ? "1. Preliminary Jurisdictional & Limitation Objections"
        : "1. Preliminary Void Ab Initio Objection: Missing Mandatory DIN (Circular 19/2019)",
      "2. Transaction-Level Reconciliation (Books vs AIS/26AS or GSTR-2B/3B)",
      "3. Legal Grounds Grounded in ITAT / GSTAT / HC Precedents",
      "4. Explicit Request for Personal Hearing (u/s 75(4) CGST / Faceless Sec 144B)",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `${governingRegime}. DIN audit: ${dinStatus}. Computed pre-deposit: INR ${firstAppealPreDepositInr.toLocaleString("en-IN")}.`,
    sourceRefs: ["IT_ACT_2025_COMMENCEMENT", "CBDT_CIRCULAR_19_2019", "CGST_SEC_74A"],
  };
}

// 5. CS: FCRA 2020 20% Cap + MCA Point-in-Time Thresholds
export function runCsFcraThresholdAudit(input: {
  foreignReceiptsInr: number;
  adminExpenseInr: number;
  plannedSubGrantInr: number;
  paidUpCapitalCr: number;
  turnoverCr: number;
  includeCompliancePack?: boolean;
}): DeterministicResult {
  const adminPercent =
    input.foreignReceiptsInr > 0
      ? Number(((input.adminExpenseInr / input.foreignReceiptsInr) * 100).toFixed(2))
      : 0;
  const fcraCapStatus = adminPercent <= 20 ? "COMPLIANT_WITHIN_20_CAP" : "BREACH_EXCEEDS_20_PERCENT_CAP";
  const subGrantStatus =
    input.plannedSubGrantInr > 0
      ? "PROHIBITED_UNDER_FCRA_2020_AMENDMENT"
      : "NO_ONWARD_TRANSFER_FLAG";

  const triggersSecretarialAudit = input.paidUpCapitalCr >= 50 || input.turnoverCr >= 250;
  const triggersCsr = input.turnoverCr >= 1000;
  const triggersInternalAudit = input.paidUpCapitalCr >= 50 || input.turnoverCr >= 200;

  const output: Record<string, unknown> = {
    fcraAdminPercent: adminPercent,
    fcraCapLimitPercent: 20,
    fcraCapStatus,
    subGrantStatus,
    mandatoryReceiptBank: "SBI New Delhi Main Branch (11, Sansad Marg) u/s 17 FCRA",
    mcaThresholdsTriggered: {
      secretarialAuditMR3_Sec204: triggersSecretarialAudit,
      internalAuditor_Sec138: triggersInternalAudit,
      csrMandate_Sec135: triggersCsr,
    },
  };

  if (input.includeCompliancePack) {
    output.complianceChecklist = [
      "Form FC-4 Annual Return (due Dec 31) + Audited Balance Sheet + CA Certificate",
      "Segregated SBI New Delhi Main Branch Receipt Account vs Utilization Account proof",
      "SS-1 Board Meeting & SS-2 General Meeting Minutes Pack",
      "SEBI PIT Structured Digital Database (SDD) Tamper-Proof Log & Quarterly PCS Certificate",
    ];
  }

  return {
    deterministicOutput: output,
    groundedSummary: `FCRA Admin Spend: ${adminPercent}% (${fcraCapStatus}); Sub-granting: ${subGrantStatus}. MCA MR-3 Secretarial Audit required: ${triggersSecretarialAudit}.`,
    sourceRefs: ["FCRA_AMENDMENT_2020_20PCT", "FCRA_SEC_17_SBI_DELHI", "COMPANIES_ACT_2013_SEC_204"],
  };
}

// Bounded Intent Classifier + Intent-Gap Flywheel Trigger
export function classifyIntentDeterministic(query: string): {
  detectedIntent: string;
  confidence: number;
  threshold: number;
  customerSegment: PersonaCode;
  suggestedServiceCode: string | null;
  isGap: boolean;
  gapType: "INTENT_BELOW_THRESHOLD" | "UNSUPPORTED_CAPABILITY" | null;
  sanitizedSummary: string;
  previewSummary: string;
} {
  const lower = query.toLowerCase();
  const sanitizedSummary = query
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, "[PAN_REDACTED]")
    .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, "[AADHAAR_REDACTED]")
    .replace(/\b\d{10}\b/g, "[PHONE_REDACTED]")
    .trim()
    .slice(0, 280);

  const rules: Array<{
    keywords: string[];
    intent: string;
    segment: PersonaCode;
    serviceCode: string;
    preview: string;
  }> = [
    {
      keywords: ["consumer", "ejagriti", "e-jagriti", "refund", "defective", "insurance", "delivery", "dcdrc", "ncdrc", "warranty"],
      intent: "CITIZEN_CONSUMER_EJAGRITI",
      segment: "CITIZEN",
      serviceCode: "CITIZEN_EJAGRITI_TRIAGE",
      preview: "Routes to CPA 2019 e-Jagriti Limitation, Forum (DCDRC/SCDRC/NCDRC) & Fee Engine.",
    },
    {
      keywords: ["bnss", "crpc", "ipc", "bns", "fir", "bail", "138", "cheque", "peshi", "saving clause"],
      intent: "ADVOCATE_CRIMINAL_OR_NI138",
      segment: "SOLO_ADVOCATE",
      serviceCode: "ADVOCATE_BNSS531_RESOLVER",
      preview: "Routes to BNSS Sec 531 Saving-Clause Resolver & Sec 138 30-15-30 Shield.",
    },
    {
      keywords: ["commercial court", "120 day", "12a", "written statement", "efiling", "e-filing", "munshi", "conflict check", "arbitration"],
      intent: "LAWFIRM_COMMERCIAL_EFILING",
      segment: "LAW_FIRM",
      serviceCode: "LAWFIRM_COMMERCIAL_SLA",
      preview: "Routes to Commercial Courts Sec 12A / 120-Day Forfeiture Lock & e-Filing 3.0 Spec.",
    },
    {
      keywords: ["gst", "drc-01", "asmt-10", "74a", "din", "income tax", "148a", "itat", "gstat", "2025 act", "tax year", "3cd"],
      intent: "CA_TAX_SCN_AND_DIN",
      segment: "CA",
      serviceCode: "CA_TAX_DIN_ROUTER",
      preview: "Routes to IT 1961/2025 Crosswalk, CGST Sec 74A & CBDT Circular 19/2019 DIN Validator.",
    },
    {
      keywords: ["fcra", "fc-4", "sbi", "sebi", "sdd", "lodr", "mca", "roc", "company secretary", "nclt", "fema", "fc-gpr"],
      intent: "CS_FCRA_SEBI_MCA",
      segment: "CS",
      serviceCode: "CS_FCRA_THRESHOLD_AUDIT",
      preview: "Routes to FCRA 20% Cap Guard, SEBI PIT SDD & Companies Act Threshold Engine.",
    },
  ];

  let best: (typeof rules)[number] | null = null;
  let hits = 0;
  for (const r of rules) {
    const count = r.keywords.filter((kw) => lower.includes(kw)).length;
    if (count > hits) {
      hits = count;
      best = r;
    }
  }

  const threshold = BRAND_CONFIG.flywheel.intentConfidenceThreshold;
  if (!best || hits === 0) {
    return {
      detectedIntent: "UNMAPPED_DOMAIN_QUERY",
      confidence: 0.32,
      threshold,
      customerSegment: "CITIZEN",
      suggestedServiceCode: null,
      isGap: true,
      gapType: "INTENT_BELOW_THRESHOLD",
      sanitizedSummary,
      previewSummary:
        "Confidence 0.32 < 0.70 threshold. No speculative answer generated; logged safely for Build-Time Deep Agent PR & Human Review.",
    };
  }

  const confidence = Math.min(0.96, Number((0.72 + (hits - 1) * 0.08).toFixed(2)));
  return {
    detectedIntent: best.intent,
    confidence,
    threshold,
    customerSegment: best.segment,
    suggestedServiceCode: best.serviceCode,
    isGap: false,
    gapType: null,
    sanitizedSummary,
    previewSummary: best.preview,
  };
}
