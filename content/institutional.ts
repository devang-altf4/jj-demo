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
  /** Optional 2-line display split for clean visual centering inside pie wedges */
  pieLines?: readonly string[];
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
  handshakeLoop: "/media/day-handshake.mp4",
  handshakeAnimWebp: "/media/day-handshake-anim.webp",
  handshakePoster: "/media/day-handshake-poster.webp",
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
    label: "Athlete NIL Claims",
    pieLines: ["Athlete NIL", "Claims"],
    href: "/portfolio",
    tagline: "$530M+ in Power 5 athlete NIL settlements purchased (2015–2025)",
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
    label: "Google Ads Antitrust",
    pieLines: ["Google Ads", "Antitrust"],
    href: "/settlements",
    tagline: "$5.3B+ in Google Ads antitrust claims purchased in the last 7 months",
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
  { label: "Athlete NIL Claims", href: "/portfolio" },
  { label: "Real Estate", href: "/real-estate" },
  { label: "Google Ads Antitrust", href: "/settlements" },
  { label: "Careers", href: "/careers" },
  { label: "News & Insights", href: "/insights" },
] as const;

export const ATHLETE_NIL_METRICS = [
  {
    value: "$530M+",
    label: "NIL Settlements Purchased",
    note: "Direct buyouts completed for eligible college athletes",
  },
  {
    value: "2015–2025",
    label: "Eligible Power 5 Seasons",
    note: "Attended a Power 5 school from 2015–2016 through 2024–2025",
  },
  {
    value: "Now",
    label: "Immediate Payout Option",
    note: "Get paid today instead of waiting 10–20 years",
  },
  {
    value: "Global",
    label: "Worldwide Servicing",
    note: "Servicing athletes from any state, any country",
  },
] as const;

export const GOOGLE_ADS_METRICS = [
  {
    value: "$5.3B+",
    label: "Google Ads Claims Purchased",
    note: "Acquired within the last 7 months",
  },
  {
    value: "Direct",
    label: "Claim Acquisitions",
    note: "Sell your qualifying claim & unlock capital now",
  },
  {
    value: "Global",
    label: "Worldwide Servicing",
    note: "Servicing businesses from any state, any country",
  },
] as const;

export const APPROACH_PILLARS = [
  {
    code: "01",
    title: "Google Ads Antitrust",
    description:
      "Our primary focus is acquiring Google Ads antitrust claims directly ($5.3B+ purchased in the last 7 months)—helping business owners worldwide sell their claims and get paid without waiting through years of appeals and arbitration.",
  },
  {
    code: "02",
    title: "Athlete NIL Claims",
    description:
      "College athletes who attended a Power 5 school from the 2015–2016 season through the 2024–2025 season have claims filed on their behalf. We have purchased over $530M in NIL settlements so athletes get paid now instead of waiting 10–20 years.",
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
    department: "Google Ads Antitrust",
    location: "Nationwide / Global Coverage",
    summary:
      "Connect directly with business owners and corporate advertisers worldwide to review qualifying Google Ads antitrust claims and guide seamless claim acquisitions.",
  },
  {
    id: "role-02",
    title: "Athlete Relations Partner — Power 5 NIL Claims",
    department: "Athlete NIL Claims",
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
    category: "Athlete NIL Claims",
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
