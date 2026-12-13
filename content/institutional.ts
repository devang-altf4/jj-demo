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

export interface TeamMember {
  name: string;
  role: string;
  email: string;
  initials: string;
  linkedin?: string;
}

export const NIGHT_MEDIA = {
  frameFolder: "/frames/miami-day-hd",
  frameCount: 120,
  mobileFrameFolder: "/frames/miami-day-mobile-hd",
  mobileFrameCount: 96,
  rooftopStill: "/media/miami-day-rooftop.webp",
  nightZoomMp4: "/media/miami-night-zoom.mp4",
  handshakeLoop: "/media/kaseya-handshake.mp4",
  handshakePoster: "/media/kaseya-handshake-poster.webp",
} as const;

export const FOUNDER: TeamMember = {
  name: "James Jones IV",
  role: "Founder",
  email: "james@jandjequitygroup.com",
  initials: "JJ",
  linkedin: "https://www.linkedin.com/in/james-jones-iv-047629199",
};

export const SENIOR_PARTNERS: readonly TeamMember[] = [
  {
    name: "Tahj Faulk",
    role: "Senior Partner",
    email: "tahj@jandjequitygroup.com",
    initials: "TF",
  },
  {
    name: "Deon Silas",
    role: "Senior Partner",
    email: "deon@jandjequitygroup.com",
    initials: "DS",
  },
  {
    name: "Antonio Long",
    role: "Senior Partner",
    email: "antonio@jandjequitygroup.com",
    initials: "AL",
  },
  {
    name: "Judah Long",
    role: "Senior Partner",
    email: "judah@jandjequitygroup.com",
    initials: "JL",
  },
  {
    name: "Alyssa Dickson",
    role: "Senior Partner",
    email: "alyssa@jandjequitygroup.com",
    initials: "AD",
  },
  {
    name: "Jordan Anderson",
    role: "Senior Partner",
    email: "jordan@jandjequitygroup.com",
    initials: "JA",
  },
  {
    name: "Joshua Johnson",
    role: "Senior Partner",
    email: "joshua@jandjequitygroup.com",
    initials: "JJ",
  },
  {
    name: "Jaykwon Walton",
    role: "Senior Partner",
    email: "jaykwon@jandjequitygroup.com",
    initials: "JW",
  },
  {
    name: "Desmond Perry",
    role: "Senior Partner",
    email: "desmond@jandjequitygroup.com",
    initials: "DP",
  },
  {
    name: "Keenan Cruz",
    role: "Senior Partner",
    email: "keenan@jandjequitygroup.com",
    initials: "KC",
  },
  {
    name: "Kevin Pazmino",
    role: "Senior Partner",
    email: "kevin@jandjequitygroup.com",
    initials: "KP",
  },
  {
    name: "Korbin Long",
    role: "Senior Partner",
    email: "korbin@jandjequitygroup.com",
    initials: "KL",
  },
  {
    name: "Molly Floyd",
    role: "Senior Partner",
    email: "molly@jandjequitygroup.com",
    initials: "MF",
  },
  {
    name: "Nebiy Desta",
    role: "Senior Partner",
    email: "nebiy@jandjequitygroup.com",
    initials: "ND",
  },
  {
    name: "Corey Jones",
    role: "Senior Partner",
    email: "corey@jandjequitygroup.com",
    initials: "CJ",
  },
] as const;

export const ALL_TEAM_CONTACTS: readonly TeamMember[] = [
  FOUNDER,
  ...SENIOR_PARTNERS,
];

export const ROOFTOP_SLICES: readonly RooftopNavSlice[] = [
  {
    id: "portfolio",
    code: "01",
    label: "Portfolio",
    href: "/portfolio",
    tagline: "$5.3B+ in Google Ads antitrust claims & $530M+ in NIL settlements",
  },
  {
    id: "real-estate",
    code: "02",
    label: "Real Estate",
    href: "/real-estate",
    tagline: "Helping first-time home buyers in Texas get approved with $0 down",
  },
  {
    id: "settlements",
    code: "03",
    label: "Settlements",
    href: "/settlements",
    tagline: "Google Ads antitrust claim acquisitions & Power 5 athlete NIL payouts",
  },
  {
    id: "careers",
    code: "04",
    label: "Careers",
    href: "/careers",
    tagline: "Join our acquisitions, partnerships & advisory team",
  },
  {
    id: "about",
    code: "05",
    label: "About",
    href: "/about",
    tagline: "Our mission, Founder James Jones IV & Senior Partners",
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
    value: "$5.3B+",
    label: "Google Ads Antitrust Claims",
    note: "Purchased within the last 7 months",
  },
  {
    value: "$530M+",
    label: "Athlete NIL Settlements",
    note: "Power 5 claims purchased across 2015–2025 seasons",
  },
  {
    value: "$0 Down",
    label: "Texas Home Buyer Approval",
    note: "Dedicated first-time home buyer pathway in Texas",
  },
  {
    value: "Global",
    label: "Worldwide Servicing",
    note: "Athletes & companies from any state, any country",
  },
] as const;

export type PortfolioSector =
  | "all"
  | "google-ads"
  | "athlete-nil"
  | "real-estate";

export interface PortfolioEntry {
  id: string;
  sector: Exclude<PortfolioSector, "all">;
  sectorLabel: string;
  name: string;
  status: string;
  scale: string;
  summary: string;
  eligibilityHighlight: string;
  coverage: string;
}

export const PORTFOLIO_ENTRIES: readonly PortfolioEntry[] = [
  {
    id: "entry-google-ads",
    sector: "google-ads",
    sectorLabel: "Google Ads Antitrust",
    name: "Google Ads Antitrust Claim Acquisitions",
    status: "Primary Focus",
    scale: "$5.3B+",
    summary:
      "We directly purchase qualifying Google Ads antitrust claims from businesses and advertisers affected by supracompetitive search and display ad pricing—helping companies sell their claims and receive capital now rather than waiting years for final litigation outcomes.",
    eligibilityHighlight:
      "Businesses & companies with qualifying Google Ads spend seeking immediate claim monetization.",
    coverage: "Any state, any country",
  },
  {
    id: "entry-athlete-nil",
    sector: "athlete-nil",
    sectorLabel: "Athlete NIL Settlements",
    name: "Power 5 College Athlete NIL Claim Buyouts",
    status: "Active Mandate",
    scale: "$530M+",
    summary:
      "If a college athlete attended a Power 5 school at any point from the 2015–2016 season through the 2024–2025 season, a settlement claim has been filed on their behalf. We purchase qualifying claims directly so athletes can get paid today instead of waiting 10–20 years.",
    eligibilityHighlight:
      "Power 5 college athletes across the 2015–2016 through 2024–2025 athletic seasons.",
    coverage: "Any state, any country",
  },
  {
    id: "entry-texas-homes",
    sector: "real-estate",
    sectorLabel: "Texas Real Estate",
    name: "Texas First-Time Home Buyer $0 Down Program",
    status: "Active Program",
    scale: "$0 Down",
    summary:
      "We help first-time home buyers across the state of Texas navigate approval and step into homeownership with $0 down—removing the upfront down-payment barrier through direct, hands-on guidance.",
    eligibilityHighlight:
      "First-time home buyers purchasing a primary residence in the state of Texas.",
    coverage: "State of Texas",
  },
] as const;

export const APPROACH_PILLARS = [
  {
    code: "01",
    title: "Google Ads Antitrust Claims",
    description:
      "Our primary focus is acquiring Google Ads antitrust claims directly—helping business owners and companies worldwide turn pending antitrust claims into immediate capital without waiting through years of appeals and arbitration.",
  },
  {
    code: "02",
    title: "Power 5 Athlete NIL Payouts",
    description:
      "College athletes who attended a Power 5 school from the 2015–2016 season through the 2024–2025 season have claims filed on their behalf. We help athletes get paid now instead of waiting 10–20 years.",
  },
  {
    code: "03",
    title: "Texas $0 Down Home Buyers",
    description:
      "We guide first-time home buyers across the state of Texas through approval with $0 down, pairing clear communication with direct partner support.",
  },
] as const;

export const CAREER_OPENINGS = [
  {
    id: "role-01",
    title: "Claims Acquisition Partner — Google Ads Antitrust",
    department: "Antitrust Claims",
    location: "Nationwide / Global Coverage",
    summary:
      "Connect directly with business owners and corporate advertisers worldwide to review qualifying Google Ads antitrust claims and guide seamless claim acquisitions.",
  },
  {
    id: "role-02",
    title: "Athlete Relations Partner — Power 5 NIL Settlements",
    department: "Athlete Settlements",
    location: "Nationwide / Global Coverage",
    summary:
      "Support former and current Power 5 college athletes (2015–2016 through 2024–2025 seasons) seeking immediate liquidity on their filed NIL settlement claims.",
  },
  {
    id: "role-03",
    title: "First-Time Home Buyer Specialist — Texas",
    department: "Real Estate",
    location: "State of Texas",
    summary:
      "Guide first-time home buyers throughout Texas through $0 down approval pathways with responsive, straightforward execution.",
  },
] as const;

export const INSIGHTS_ARTICLES = [
  {
    id: "insight-google-ads",
    category: "Google Ads Antitrust",
    date: "Antitrust Claim Brief",
    title:
      "Google Ads Antitrust Claims: How Businesses Convert Pending Recovery Into Immediate Capital",
    excerpt:
      "Following landmark federal antitrust rulings establishing Google's unlawful monopolies in search and display advertising, affected advertisers face years of individual arbitration and appellate proceedings. Selling a qualifying claim lets business owners realize value today without waiting on prolonged court timelines.",
  },
  {
    id: "insight-nil-athletes",
    category: "Athlete NIL Settlements",
    date: "Power 5 Eligibility Guide",
    title:
      "Power 5 Athletes (2015–2016 to 2024–2025): Getting Paid Now Instead of Waiting 10–20 Years",
    excerpt:
      "Retroactive NIL settlement payouts for Power 5 athletes are structured across multi-year schedules and face appellate stays. J&J Equity Group has purchased over $530M in NIL settlements so eligible athletes from any state or country can access their payout directly.",
  },
  {
    id: "insight-texas-homebuyers",
    category: "Texas Real Estate",
    date: "Homeownership Overview",
    title:
      "Stepping Into Homeownership: Helping First-Time Buyers in Texas Get Approved With $0 Down",
    excerpt:
      "Saving for a traditional down payment remains the single largest obstacle for first-time buyers. Our dedicated Texas program focuses on helping qualified first-time buyers across the state secure approval with $0 down.",
  },
] as const;
