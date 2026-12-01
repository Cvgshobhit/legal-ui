export const BRAND_CONFIG = {
  name: "NyayaSetu",
  tagline: "Unified Legal, Tax & Corporate Intelligence Ecosystem",
  subTagline: "Plain-language justice for every citizen. Deterministic precision for Law Firms, Advocates, CAs & CSs.",
  dataResidencyRegion: "ap-south-1 (India)",
  dpdpConsentVersion: "2026.1",
  credits: {
    signupWelcomeCredits: 100,
    referralLoginBonusCredits: 50,
    invitedServiceLoginBonus: 25,
  },
  flywheel: {
    intentConfidenceThreshold: 0.7,
  },
} as const;

export type PersonaCode = "LAW_FIRM" | "SOLO_ADVOCATE" | "CA" | "CS" | "CITIZEN";

export const PERSONA_META: Record<
  PersonaCode,
  {
    label: string;
    shortLabel: string;
    audience: string;
    headline: string;
    summary: string;
    keyLaws: string[];
    freeTools: string[];
    paidService: { code: string; title: string; credits: number };
  }
> = {
  CITIZEN: {
    label: "Common Man & Consumers",
    shortLabel: "Citizen",
    audience: "B2C Self-Help & MSMEs",
    headline: "File consumer complaints & resolve disputes without legal jargon",
    summary:
      "Check 2-year CPA 2019 eligibility, compute exact DCDRC/SCDRC/NCDRC fees, generate 15-day notices, and assemble e-Jagriti PDFs under 10 MB.",
    keyLaws: ["CPA 2019 & Rules 2020", "e-Jagriti Portal", "Sec 138 NI Act", "RBI CMS / RTI"],
    freeTools: ["e-Jagriti Fee & Forum Router", "Sec 69 2-Year Limitation Check", "Sec 138 30-15-30 Shield"],
    paidService: {
      code: "CITIZEN_EJAGRITI_PACKET",
      title: "e-Jagriti Filing Packet & Demand Notice",
      credits: 25,
    },
  },
  SOLO_ADVOCATE: {
    label: "Individual Advocates",
    shortLabel: "Solo Advocate",
    audience: "District, Sessions & High Courts",
    headline: "Pocket Peshi clarity & deterministic IPC/BNS saving-clause resolution",
    summary:
      "Resolve CrPC vs BNSS applicability under Sec 531 BNSS, generate bilingual Sec 138 & bail pleadings, and track Peshi dates without enterprise bloat.",
    keyLaws: ["BNSS Sec 531 / BNS Sec 358", "Art. 20(1) Constitution", "Sec 138 NI Act", "CPC / State Fees"],
    freeTools: ["BNSS Sec 531 Saving-Clause Resolver", "IPC <-> BNS Crosswalk", "Sec 138 Deadline Tracker"],
    paidService: {
      code: "ADVOCATE_PLEADING_PACK",
      title: "Bilingual Sec 138 / Bail Pleading Pack",
      credits: 15,
    },
  },
  LAW_FIRM: {
    label: "Law Firms",
    shortLabel: "Law Firms",
    audience: "Multi-Partner & Multi-Court Teams",
    headline: "Enforce 120-day Commercial Court locks & zero-defect e-Filing 3.0 bundles",
    summary:
      "Run party/CIN conflict checks, bridge Court Clerk (Munshi) courtroom updates to partners, guard Sec 12A/120-day forfeitures, and compile bookmarked paperbooks.",
    keyLaws: ["Commercial Courts Act Sec 12A", "Order VIII Rule 1 (120 Days)", "Arbitration Sec 29A/34", "e-Filing 3.0"],
    freeTools: ["120-Day Written Statement Lock", "Sec 12A Mediation Gate", "SCD2 Precedent Audit"],
    paidService: {
      code: "LAWFIRM_EFILING3_COMPILER",
      title: "e-Filing 3.0 Bookmark & Conflict Audit Pack",
      credits: 30,
    },
  },
  CA: {
    label: "Chartered Accountants",
    shortLabel: "CAs (Tax & Audit)",
    audience: "Direct Tax, GST, Audit & ITAT/GSTAT",
    headline: "Navigate Income-tax 1961 <-> 2025, GST Sec 74A & DIN validity deterministically",
    summary:
      "Route AY vs Tax Year rules across 1961 & 2025 Acts, verify CBDT Circular 19/2019 DINs, reconcile AIS/26AS/GSTR-2B, and build DRC-06 / ITAT replies.",
    keyLaws: ["Income-tax Act 1961 & 2025", "CGST Sec 73/74 & Sec 74A", "CBDT Circular 19/2019 DIN", "Form 3CD / GSTAT"],
    freeTools: ["1961 <-> 2025 Tax Year Router", "GST Sec 74A Timeline Check", "Mandatory DIN Validator"],
    paidService: {
      code: "CA_SCN_REPLY_PACK",
      title: "Tax SCN Reply (DRC-06 / 148A) & Pre-Deposit Pack",
      credits: 20,
    },
  },
  CS: {
    label: "Company Secretaries",
    shortLabel: "CSs (Corp & FCRA)",
    audience: "MCA V3, SEBI, FEMA, FCRA & NCLT",
    headline: "Enforce FCRA 20% caps, SEBI SDD audit logs & MCA V3 compliance matrices",
    summary:
      "Evaluate point-in-time Companies Act thresholds, guard FCRA 2020 20% admin expense limits & SBI New Delhi rules, track SEBI Reg 30/SDD, and file FC-4/MCA forms.",
    keyLaws: ["FCRA 2010 & 2020 (20% Cap)", "Companies Act 2013 & MCA V3", "SEBI LODR / PIT SDD", "FEMA FC-GPR / FLA"],
    freeTools: ["FCRA 20% Cap & Sub-Grant Guard", "Point-in-Time MCA Thresholds", "SEBI Reg 30 Clock"],
    paidService: {
      code: "CS_SEBI_FC4_PACK",
      title: "FC-4 Annual Return, SEBI SDD & MCA Pack",
      credits: 20,
    },
  },
};

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "ta", label: "தமிழ் (Tamil)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "gu", label: "ગુજરાતી (Gujarati)" },
  { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
  { code: "ml", label: "മലയാളം (Malayalam)" },
] as const;
