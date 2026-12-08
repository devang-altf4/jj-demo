export type TrackId = "real_estate" | "settlement" | "special_situations";

export const FIRM_META = {
  name: "J&J Equity Group",
  domain: "jandjequitygroup.com",
  headquarters: "Downtown Miami · Biscayne Bay Corridor",
  landmark: "Kaseya Center & Biscayne Bay",
  phoneDisplay: "[XXX-XXX-XXXX]",
  phoneHref: "tel:+10000000000",
  advisorEmail: "advisory@jandjequitygroup.com",
} as const;

export const PLACEHOLDER_FIGURES = {
  closeDays: "[X]",
  offerHours: "[48]",
  paymentYears: "[X]",
  defaultMonthlyLabel: "[$850]",
  defaultLumpSumLabel: "[$XXX,XXX]",
  capitalDeployedLabel: "$[XX]M",
  yearsActiveLabel: "[XX]",
  transactionsLabel: "[XXX]",
  statesLabel: "[XX]",
  settlementShareLabel: "[42]%",
  realEstateShareLabel: "[35]%",
  specialSituationsShareLabel: "[23]%",
} as const;

export const ILLUSTRATIVE_ESTIMATOR = {
  defaultMonthly: 850,
  minMonthly: 150,
  maxMonthly: 15000,
  defaultYears: 20,
  minYears: 1,
  maxYears: 35,
  startYear: 2026,
  /**
   * Illustrative-only annual discount rate for demo calculation.
   * Not an actual quote, underwriting rate, or offer.
   */
  illustrativeAnnualDiscountRate: 0.085,
} as const;

export function computeIllustrativeLumpSum(
  monthlyPayment: number,
  yearsRemaining: number,
  annualDiscountRate: number = ILLUSTRATIVE_ESTIMATOR.illustrativeAnnualDiscountRate
): number {
  const safeMonthly = Math.max(0, Number.isFinite(monthlyPayment) ? monthlyPayment : 0);
  const safeYears = Math.max(1, Math.min(35, Number.isFinite(yearsRemaining) ? yearsRemaining : 1));
  const months = Math.round(safeYears * 12);
  const monthlyRate = annualDiscountRate / 12;

  if (monthlyRate <= 0) {
    return Math.round(safeMonthly * months);
  }

  const pvFactor = (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate;
  return Math.round(safeMonthly * pvFactor);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const TRACK_COPY: Record<
  TrackId,
  {
    id: TrackId;
    eyebrow: string;
    title: string;
    headline: string;
    description: string;
    proofHeadline: string;
    proofSummary: string;
    ctaLabel: string;
    mobileCtaLabel: string;
    steps: { number: string; label: string; detail: string }[];
  }
> = {
  real_estate: {
    id: "real_estate",
    eyebrow: "Real Estate Acquisitions",
    title: "Real Estate Acquisitions",
    headline: "Sell with certainty.",
    description:
      "Direct acquisitions with our own capital. No financing contingencies, no delays.",
    proofHeadline: `We close in as little as ${PLACEHOLDER_FIGURES.closeDays} days.`,
    proofSummary: `Offers in ${PLACEHOLDER_FIGURES.offerHours} hours · Close in ${PLACEHOLDER_FIGURES.closeDays} days.`,
    ctaLabel: "I'm selling property",
    mobileCtaLabel: "Sell Property",
    steps: [
      {
        number: "01",
        label: "Submit property",
        detail: "Share residential or commercial asset details in minutes.",
      },
      {
        number: "02",
        label: `Offer in ${PLACEHOLDER_FIGURES.offerHours} hours`,
        detail: "Direct capital underwriting without lender committees.",
      },
      {
        number: "03",
        label: "Close",
        detail: "Predictable closing directly funded on your schedule.",
      },
    ],
  },
  settlement: {
    id: "settlement",
    eyebrow: "Structured Settlements",
    title: "Structured Settlements",
    headline: "Your future payments, available now.",
    description:
      "We purchase structured settlements and annuities for a single lump sum.",
    proofHeadline: `Turn ${PLACEHOLDER_FIGURES.paymentYears} years of payments into one lump sum.`,
    proofSummary: "Free, no-obligation quote · Court-approved.",
    ctaLabel: "I have a settlement",
    mobileCtaLabel: "Get Settlement Quote",
    steps: [
      {
        number: "01",
        label: "Free quote",
        detail: "Review a clear, no-obligation valuation of future payouts.",
      },
      {
        number: "02",
        label: "Court approval",
        detail: "Guided petition under state Structured Settlement Protection Acts.",
      },
      {
        number: "03",
        label: "Funds",
        detail: "Single lump-sum disbursement delivered on your timeline.",
      },
    ],
  },
  special_situations: {
    id: "special_situations",
    eyebrow: "Direct Equity & Special Situations",
    title: "Special Situations",
    headline: "Flexible capital where conventional lenders hesitate.",
    description:
      "Bespoke direct equity and bridge structures for complex residential, commercial, and corporate capital transitions.",
    proofHeadline: `Principal capital decisions anchored in ${PLACEHOLDER_FIGURES.offerHours} hours.`,
    proofSummary: "Private balance sheet · Complex transactions.",
    ctaLabel: "Discuss a Special Situation",
    mobileCtaLabel: "Special Situations",
    steps: [
      {
        number: "01",
        label: "Brief evaluation",
        detail: "Share capital structure, asset profile, or timeline constraints.",
      },
      {
        number: "02",
        label: "Principal structuring",
        detail: "Direct underwriting tailored around judicial or closing hurdles.",
      },
      {
        number: "03",
        label: "Execution",
        detail: "Funded cleanly from internal private equity reserves.",
      },
    ],
  },
};

export const CONCEPT_2_COPY = {
  eyebrow: "Structured Settlements · Liquidity Architecture",
  chapters: [
    {
      id: "wait",
      code: "01",
      shortLabel: "Waiting",
      eyebrow: "Periodic Payout Schedule",
      headline: "Your settlement pays out over decades.",
      body: "Monthly distributions stretch across years while major opportunities and obligations arrive in the present.",
    },
    {
      id: "events",
      code: "02",
      shortLabel: "Life Events",
      eyebrow: "Real-World Milestones",
      headline: "Life doesn't wait 20 years.",
      body: "Capital needs rarely follow a rigid annuity calendar. Timing matters when family, health, or ownership milestones arise.",
    },
    {
      id: "compress",
      code: "03",
      shortLabel: "Compression",
      eyebrow: "Present Valuation",
      headline: "We bring your future forward.",
      body: "J&J Equity Group structures a court-approved purchase of all or part of your future payment stream into accessible capital.",
    },
    {
      id: "lump",
      code: "04",
      shortLabel: "Lump Sum",
      eyebrow: "Single Disbursement",
      headline: "One payment. On your timeline.",
      body: "Receive one lump-sum disbursement on your timeline upon qualified court approval under applicable state law.",
    },
  ],
  lifeEvents: [
    {
      id: "home",
      positionRatio: 0.24,
      yearOffset: 4,
      label: "Home down payment",
    },
    {
      id: "medical",
      positionRatio: 0.52,
      yearOffset: 10,
      label: "Medical bills",
    },
    {
      id: "business",
      positionRatio: 0.8,
      yearOffset: 16,
      label: "Business opportunity",
    },
  ],
  ctaLabel: "Get My Free Quote",
  ctaPrompt: "See what your future payments are worth today",
} as const;

export const COMPLIANCE_DISCLOSURES = {
  courtApprovalShort:
    "All structured settlement transfers require qualified court approval under applicable state Structured Settlement Protection Acts (and IRC §5891). Funding occurs on your timeline following judicial approval.",
  estimatorIllustrative:
    "Illustrative only — not an offer, commitment, or legal/tax advice. Actual purchase pricing depends on underwriting, discount rate disclosure, annuity issuer, and court approval.",
  counselReview:
    "Regulatory notice: Demo settlement copy and figures must be reviewed by client legal counsel prior to production launch.",
} as const;

export const MIAMI_ASSETS = {
  navySplit: "/images/miami-kaseya-navy-split.png",
  alabaster: "/images/miami-settlement-alabaster.png",
  duskPanorama: "/images/miami-kaseya-dusk-panorama.png",
  liquidityHorizon: "/images/miami-liquidity-horizon.png",
  realEstateDetail: "/images/miami-real-estate-detail.png",
  concept2Waiting: "/images/concept2-kaseya-waiting-dusk.png",
  concept2Compression: "/images/concept2-kaseya-compression-gold.png",
  concept2Finale: "/images/concept2-kaseya-lump-finale.png",
  concept2NeonGold: "/images/concept2-3d-kaseya-neon-gold.png",
  concept2VaultSculpture: "/images/concept2-3d-vault-gold-sculpture.png",
  concept2PenthouseDusk: "/images/concept2-3d-miami-penthouse-dusk.png",
} as const;

export const CINEMA_MEDIA = {
  logoFull: "/brand/jj-equity-logo.png",
  logoMark: "/brand/jj-mark.png",
  hero: {
    frameFolder: "/frames/hero",
    frameCount: 119,
    videoLoop: "/media/hero-loop.mp4",
    poster: "/media/hero-poster.webp",
  },
  acquisition: {
    frameFolder: "/frames/acquisition",
    frameCount: 95,
    videoLoop: "/media/acquisition-loop.mp4",
    poster: "/media/acquisition-poster.webp",
  },
  settlement: {
    videoLoop: "/media/settlement-loop.mp4",
    poster: "/media/settlement-poster.webp",
  },
} as const;

export const ATLAS_MEDIA = {
  skylineLoop: "/media/atlas-skyline-loop.mp4",
  skylinePoster: "/media/atlas-skyline-poster.webp",
  monolithLoop: "/media/atlas-monolith-loop.mp4",
  monolithPoster: "/media/atlas-monolith-poster.webp",
} as const;

export const KASEYA_MEDIA = {
  handshakeLoop: "/media/kaseya-handshake.mp4",
  handshakePoster: "/media/kaseya-handshake-poster.webp",
  aerialLoop: "/media/kaseya-aerial-loop.mp4",
  aerialPoster: "/media/kaseya-aerial-poster.webp",
  miamiOrbitLoop: "/media/miami-drone-orbit.mp4",
  miamiOrbitPoster: "/media/miami-drone-orbit-poster.webp",
  acquisitionLoop: "/media/acquisition-loop.mp4",
  acquisitionPoster: "/media/acquisition-poster.webp",
  settlementLoop: "/media/settlement-loop.mp4",
  settlementPoster: "/media/settlement-poster.webp",
  continuousFlight: {
    frameFolder: "/frames/miami-flight",
    frameCount: 359,
    poster: "/media/miami-continuous-poster.webp",
    videoLoop: "/media/miami-continuous-flight.mp4",
  },
} as const;

export type KaseyaSliceId =
  | "about"
  | "real-estate"
  | "settlements"
  | "portfolio"
  | "careers";

export interface KaseyaPieSlice {
  id: KaseyaSliceId;
  code: string;
  label: string;
  shortLabel: string;
  target: `#${KaseyaSliceId}`;
  eyebrow: string;
  summary: string;
  metricBadge: string;
  accentHex: string;
}

export const KASEYA_PIE_SLICES: readonly KaseyaPieSlice[] = [
  {
    id: "about",
    code: "01",
    label: "About",
    shortLabel: "About",
    target: "#about",
    eyebrow: "Downtown Miami HQ",
    summary:
      "Principal private equity buyout firm headquartered along Miami's Biscayne Bay & Kaseya Center corridor.",
    metricBadge: `${PLACEHOLDER_FIGURES.yearsActiveLabel} Yrs · ${PLACEHOLDER_FIGURES.capitalDeployedLabel}`,
    accentHex: "#DFBE78",
  },
  {
    id: "real-estate",
    code: "02",
    label: "Real Estate",
    shortLabel: "Real Estate",
    target: "#real-estate",
    eyebrow: "Direct Acquisitions",
    summary:
      "Commercial and residential buyouts funded directly from internal capital with zero financing contingencies.",
    metricBadge: `Offers in ${PLACEHOLDER_FIGURES.offerHours} Hrs`,
    accentHex: "#C5A059",
  },
  {
    id: "settlements",
    code: "03",
    label: "Settlements",
    shortLabel: "Settlements",
    target: "#settlements",
    eyebrow: "Court-Approved Liquidity",
    summary:
      "Convert 10–25+ years of periodic structured settlement or annuity payouts into a single lump sum.",
    metricBadge: "SSPA & IRC §5891",
    accentHex: "#E7C986",
  },
  {
    id: "portfolio",
    code: "04",
    label: "Portfolio",
    shortLabel: "Portfolio",
    target: "#portfolio",
    eyebrow: "Case Studies & Capital",
    summary:
      "Illustrative capital deployment across real estate acquisitions, structured settlements, and special situations.",
    metricBadge: `${PLACEHOLDER_FIGURES.transactionsLabel} Transactions`,
    accentHex: "#B58E47",
  },
  {
    id: "careers",
    code: "05",
    label: "Careers",
    shortLabel: "Careers",
    target: "#careers",
    eyebrow: "Join the Miami Desk",
    summary:
      "Work directly alongside principals in Downtown Miami across acquisitions, underwriting, and legal compliance.",
    metricBadge: "Miami · On-Site",
    accentHex: "#D4AF6A",
  },
] as const;

export const KASEYA_CASE_STUDIES = [
  {
    id: "case-re-miami",
    category: "real_estate" as const,
    categoryLabel: "Real Estate",
    title: "South Florida Commercial Mixed-Use Buyout",
    location: "Miami-Dade Corridor, FL",
    figure: "$[XX]M",
    timeline: `Offer in ${PLACEHOLDER_FIGURES.offerHours} hrs · Closed in ${PLACEHOLDER_FIGURES.closeDays} days`,
    summary:
      "Direct principal acquisition structured without third-party lender committees, delivering closing certainty on the seller's timeline.",
  },
  {
    id: "case-ss-lump",
    category: "settlement" as const,
    categoryLabel: "Structured Settlements",
    title: "20-Year Periodic Annuity Transfer",
    location: "Multi-State Court Approved",
    figure: PLACEHOLDER_FIGURES.defaultLumpSumLabel,
    timeline: "Qualified SSPA Court Order · IRC §5891",
    summary:
      "Converted long-dated monthly periodic disbursements into immediate lump-sum capital following full judicial approval and transparent rate disclosure.",
  },
  {
    id: "case-sp-probate",
    category: "special_situations" as const,
    categoryLabel: "Special Situations",
    title: "Complex Multi-Party Estate & Title Liquidity",
    location: "South Florida Waterfront",
    figure: "$[XX]M",
    timeline: `Principal Underwriting in ${PLACEHOLDER_FIGURES.offerHours} hrs`,
    summary:
      "Bespoke direct equity structure resolving multi-party partition timing hurdles where conventional bank financing stalled.",
  },
  {
    id: "case-re-res",
    category: "real_estate" as const,
    categoryLabel: "Real Estate",
    title: "Residential Portfolio Direct Acquisition",
    location: "Tri-County South Florida",
    figure: "$[XX]M",
    timeline: `Closed in ${PLACEHOLDER_FIGURES.closeDays} days · All-Cash`,
    summary:
      "Internal balance-sheet acquisition executed cleanly with zero financing contingencies and flexible post-closing occupancy.",
  },
] as const;

export const CAREER_TRACKS = [
  {
    id: "acquisitions-associate",
    code: "01",
    role: "Real Estate Acquisitions Associate",
    location: "Downtown Miami · Principal Desk",
    focus: "Underwriting, deal sourcing, direct seller negotiations, and rapid 48-hour valuation modeling.",
  },
  {
    id: "settlement-underwriter",
    code: "02",
    role: "Structured Settlement Underwriter",
    location: "Downtown Miami · Liquidity Desk",
    focus: "Present-value stream pricing, annuity issuer verification, and claimant advisory communications.",
  },
  {
    id: "sspa-compliance",
    code: "03",
    role: "Transaction & SSPA Compliance Coordinator",
    location: "Downtown Miami · Legal Operations",
    focus: "State Structured Settlement Protection Act filings, court hearing coordination, and closing execution.",
  },
] as const;

export const CAPITAL_PILLARS = [
  {
    id: "settlement",
    code: "01",
    title: "Structured Settlements",
    shareLabel: PLACEHOLDER_FIGURES.settlementShareLabel,
    allocationRange: "0% 42%",
    color: "#C5A059",
    headline: "Future payments, converted to capital today.",
    summary:
      "We purchase periodic structured settlement and annuity streams for a single court-approved lump sum, giving holders immediate control without waiting decades.",
    criteria: [
      "Judicial SSPA & IRC §5891 court-order compliance",
      "Full or partial payment stream transfers",
      "Clear discount-rate & net-payout transparency",
    ],
  },
  {
    id: "real_estate",
    code: "02",
    title: "Real Estate Acquisitions",
    shareLabel: PLACEHOLDER_FIGURES.realEstateShareLabel,
    allocationRange: "42% 77%",
    color: "#0B192C",
    headline: "Direct property acquisitions with speed and certainty.",
    summary:
      "J&J Equity Group acquires residential and commercial properties directly with internal capital—eliminating bank financing contingencies and committee delays.",
    criteria: [
      `Indicative buyout offers issued within ${PLACEHOLDER_FIGURES.offerHours} hours`,
      `Predictable closings in as little as ${PLACEHOLDER_FIGURES.closeDays} days`,
      "South Florida focus & opportunistic U.S. assets",
    ],
  },
  {
    id: "special_situations",
    code: "03",
    title: "Direct Equity & Special Situations",
    shareLabel: PLACEHOLDER_FIGURES.specialSituationsShareLabel,
    allocationRange: "77% 100%",
    color: "#8A6A32",
    headline: "Flexible capital where conventional lenders hesitate.",
    summary:
      "For complex real estate workouts, probate/partition liquidity, or tailored structured capital needs, our principal desk structures direct solutions.",
    criteria: [
      "Private balance-sheet flexibility",
      "Complex title, probate, or multi-party buyouts",
      "Discrete principal-to-principal execution",
    ],
  },
] as const;

export const LEDGER_ROWS = [
  {
    metric: "Operating Tenure",
    value: `${PLACEHOLDER_FIGURES.yearsActiveLabel} Years`,
    category: "Institutional Continuity",
  },
  {
    metric: "Capital Deployed",
    value: PLACEHOLDER_FIGURES.capitalDeployedLabel,
    category: "Principal Balance Sheet",
  },
  {
    metric: "Completed Transactions",
    value: PLACEHOLDER_FIGURES.transactionsLabel,
    category: "Settlements & Acquisitions",
  },
  {
    metric: "Active Jurisdictions",
    value: `${PLACEHOLDER_FIGURES.statesLabel} States`,
    category: "State Court & Asset Coverage",
  },
  {
    metric: "Indicative Underwriting Review",
    value: `${PLACEHOLDER_FIGURES.offerHours} Hours`,
    category: "Direct Principal Desk",
  },
] as const;
