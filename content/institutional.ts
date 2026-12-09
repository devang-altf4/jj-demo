export type InstitutionalSliceId =
  | "portfolio"
  | "real-estate"
  | "settlements"
  | "careers"
  | "about";

export interface RooftopNavSlice {
  id: InstitutionalSliceId;
  code: string;
  label: string;
  href: string;
  tagline: string;
}

export const NIGHT_MEDIA = {
  frameFolder: "/frames/miami-night-hd2",
  frameCount: 120,
  mobileFrameFolder: "/frames/miami-night-mobile-hd",
  mobileFrameCount: 96,
  rooftopStill: "/media/miami-night-rooftop.webp",
  nightZoomMp4: "/media/miami-night-zoom.mp4",
  handshakeLoop: "/media/kaseya-handshake.mp4",
  handshakePoster: "/media/kaseya-handshake-poster.webp",
} as const;

export const ROOFTOP_SLICES: readonly RooftopNavSlice[] = [
  {
    id: "portfolio",
    code: "01",
    label: "Portfolio",
    href: "/portfolio",
    tagline: "Managed investments & representative transactions",
  },
  {
    id: "real-estate",
    code: "02",
    label: "Real Estate",
    href: "/real-estate",
    tagline: "Direct residential & commercial acquisitions",
  },
  {
    id: "settlements",
    code: "03",
    label: "Settlements",
    href: "/settlements",
    tagline: "Court-approved structured settlement acquisitions",
  },
  {
    id: "careers",
    code: "04",
    label: "Careers",
    href: "/careers",
    tagline: "Join our investment & operations team",
  },
  {
    id: "about",
    code: "05",
    label: "About",
    href: "/about",
    tagline: "Who we are, our approach & leadership",
  },
] as const;

export const INSTITUTIONAL_NAV = [
  { label: "About", href: "/about" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Real Estate", href: "/real-estate" },
  { label: "Settlements", href: "/settlements" },
  { label: "Careers", href: "/careers" },
  { label: "News & Insights", href: "/insights" },
] as const;

export const PORTFOLIO_KEY_METRICS = [
  {
    value: "[XX]+",
    label: "Portfolio Companies & Assets",
    note: "Editable firm figure",
  },
  {
    value: "$[X.X]B",
    label: "Assets Under Management",
    note: "Editable firm figure",
  },
  {
    value: "[XXX]+",
    label: "Transactions Completed",
    note: "Editable firm figure",
  },
  {
    value: "$[XX]B",
    label: "Aggregate Enterprise Value",
    note: "Editable firm figure",
  },
] as const;

export type PortfolioSector =
  | "all"
  | "real-estate"
  | "settlements"
  | "special-situations";

export interface PortfolioEntry {
  id: string;
  sector: Exclude<PortfolioSector, "all">;
  sectorLabel: string;
  name: string;
  status: string;
  scale: string;
  summary: string;
  partnerQuote: string;
  partnerAttribution: string;
}

export const PORTFOLIO_ENTRIES: readonly PortfolioEntry[] = [
  {
    id: "entry-01",
    sector: "real-estate",
    sectorLabel: "Real Estate",
    name: "[Commercial Mixed-Use Asset — Client Name Pending]",
    status: "Active Holding",
    scale: "$[XX]M",
    summary:
      "Direct acquisition of an institutional commercial property executed with internal capital and streamlined due diligence.",
    partnerQuote:
      "“[Client testimonial placeholder — certainty of execution and direct principal communication throughout closing.]”",
    partnerAttribution: "[Partner / Seller Title, Organization]",
  },
  {
    id: "entry-02",
    sector: "settlements",
    sectorLabel: "Settlements",
    name: "[Structured Annuity Portfolio — Mandate Placeholder]",
    status: "Completed",
    scale: "$[XX]M",
    summary:
      "Acquisition of long-dated periodic settlement obligations executed under full state judicial review and statutory compliance.",
    partnerQuote:
      "“[Client testimonial placeholder — transparent documentation and seamless coordination through court approval.]”",
    partnerAttribution: "[Counsel / Representative Title]",
  },
  {
    id: "entry-03",
    sector: "real-estate",
    sectorLabel: "Real Estate",
    name: "[Multifamily Residential Portfolio — Placeholder]",
    status: "Realized",
    scale: "$[XX]M",
    summary:
      "Strategic acquisition and operational repositioning of residential holdings across target metropolitan corridors.",
    partnerQuote:
      "“[Client testimonial placeholder — disciplined institutional partner focused on long-term asset value.]”",
    partnerAttribution: "[Operating Partner Title]",
  },
  {
    id: "entry-04",
    sector: "special-situations",
    sectorLabel: "Special Situations",
    name: "[Structured Equity & Liquidity Mandate — Placeholder]",
    status: "Active Holding",
    scale: "$[XX]M",
    summary:
      "Tailored capital structure addressing complex ownership transitions and multi-party liquidity requirements.",
    partnerQuote:
      "“[Client testimonial placeholder — creative structuring where conventional financing fell short.]”",
    partnerAttribution: "[Advisor / Principal Title]",
  },
] as const;

export const APPROACH_PILLARS = [
  {
    code: "01",
    title: "Principal Alignment",
    description:
      "We invest our own capital with a long-term institutional perspective, aligning decision-making directly with counterparties and partners.",
  },
  {
    code: "02",
    title: "Disciplined Underwriting",
    description:
      "Every transaction undergoes thorough legal, structural, and financial review designed to preserve clarity and certainty from initial dialogue through closing.",
  },
  {
    code: "03",
    title: "Confidential Execution",
    description:
      "We operate discreetly on complex real estate, structured settlement, and special situation mandates that require experienced principal judgment.",
  },
] as const;

export const LEADERSHIP_PLACEHOLDERS = [
  {
    name: "[Executive Name]",
    role: "Managing Partner",
    bio: "[Brief biography placeholder detailing leadership experience across acquisitions, investments, and strategy.]",
  },
  {
    name: "[Executive Name]",
    role: "Partner, Investments",
    bio: "[Brief biography placeholder covering real estate underwriting, portfolio management, and transaction execution.]",
  },
  {
    name: "[Executive Name]",
    role: "Managing Director, Structured Assets",
    bio: "[Brief biography placeholder covering structured settlement operations, compliance, and counterparty relations.]",
  },
  {
    name: "[Executive Name]",
    role: "Director, Operations & Legal",
    bio: "[Brief biography placeholder covering regulatory oversight, judicial review coordination, and firm administration.]",
  },
] as const;

export const CAREER_OPENINGS = [
  {
    id: "role-01",
    title: "Investment Associate — Real Estate",
    department: "Investments",
    location: "[Office Location Pending]",
    summary:
      "Support underwriting, market analysis, due diligence, and transaction execution across direct property acquisitions.",
  },
  {
    id: "role-02",
    title: "Analyst — Structured Assets",
    department: "Settlements",
    location: "[Office Location Pending]",
    summary:
      "Evaluate periodic payment structures, coordinate documentation, and support counterparties through judicial approval workflows.",
  },
  {
    id: "role-03",
    title: "Operations & Compliance Coordinator",
    department: "Operations",
    location: "[Office Location Pending]",
    summary:
      "Manage closing checklists, statutory filings, and institutional reporting across active firm mandates.",
  },
] as const;

export const INSIGHTS_ARTICLES = [
  {
    id: "insight-01",
    category: "Market Perspective",
    date: "[Month Year]",
    title: "[Institutional Perspective Headline — Direct Real Estate Capital]",
    excerpt:
      "An overview of how flexible principal capital navigates shifting interest-rate environments and institutional transaction timelines.",
  },
  {
    id: "insight-02",
    category: "Firm Announcement",
    date: "[Month Year]",
    title: "[Transaction Announcement — Representative Portfolio Update]",
    excerpt:
      "Placeholder for official firm press releases, completed mandate announcements, and strategic partnership milestones.",
  },
  {
    id: "insight-03",
    category: "Regulatory Brief",
    date: "[Month Year]",
    title: "[Structured Settlement Transfers & Judicial Compliance Overview]",
    excerpt:
      "Key governance standards under state Structured Settlement Protection Acts (SSPAs) and federal IRC §5891 guidelines.",
  },
] as const;

export const OFFICE_LOCATIONS_PLACEHOLDER = [
  {
    city: "[Primary Office City]",
    label: "Headquarters",
    address: "[Street Address, Suite — Pending Client Confirmation]",
    phone: "[XXX-XXX-XXXX]",
  },
  {
    city: "[Regional Office / Coverage]",
    label: "Regional Presence",
    address: "[Additional Office or National Coverage Details — Pending]",
    phone: "[XXX-XXX-XXXX]",
  },
] as const;
