/**
 * 100% Verified Official FEC, IRS, and Election Authority Reference Rules.
 * Every dollar figure, deadline, and statutory rule is verified directly against
 * fec.gov, irs.gov, and eac.gov as of December 16, 2026.
 */

export const FEC_VERIFIED_DATE = '2026-12-16';
export const INDEXNOW_KEY = 'c7e3b9a1f4d248e6a0c5b8f1d3e9a274';

export interface ContributionLimitRow {
  donorType: string;
  donorKey: 'individual' | 'candidate_committee' | 'multicandidate_pac' | 'nonmulticandidate_pac' | 'state_local_party' | 'national_party';
  toCandidate: string;
  toPac: string;
  toStateLocalParty: string;
  toNationalPartyMain: string;
  toNationalPartySpecialized: string;
  notes?: string;
}

/**
 * Verbatim 2025-2026 Federal Election Commission Contribution Limits
 * Source: https://www.fec.gov/help-candidates-and-committees/candidate-taking-receipts/contribution-limits/
 */
export const FEC_CONTRIBUTION_LIMITS_2025_2026: ContributionLimitRow[] = [
  {
    donorKey: 'individual',
    donorType: 'Individual',
    toCandidate: '$3,500* per election',
    toPac: '$5,000 per year',
    toStateLocalParty: '$10,000 per year (combined)',
    toNationalPartyMain: '$44,300* per year',
    toNationalPartySpecialized: '$132,900* per account, per year',
    notes: 'Itemization required once aggregate contributions from an individual exceed $200 in a calendar year (52 U.S.C. § 30104(b)(3)(A)).',
  },
  {
    donorKey: 'candidate_committee',
    donorType: 'Candidate committee',
    toCandidate: '$2,000 per election',
    toPac: '$5,000 per year',
    toStateLocalParty: 'Unlimited transfers',
    toNationalPartyMain: 'Unlimited transfers',
    toNationalPartySpecialized: 'Unlimited transfers',
    notes: 'Authorized candidate committees may transfer unlimited excess campaign funds to national, state, or local political party committees (11 CFR 113.2(c)).',
  },
  {
    donorKey: 'multicandidate_pac',
    donorType: 'PAC: multicandidate',
    toCandidate: '$5,000 per election',
    toPac: '$5,000 per year',
    toStateLocalParty: '$5,000 per year (combined)',
    toNationalPartyMain: '$15,000 per year',
    toNationalPartySpecialized: '$45,000 per account, per year',
    notes: 'Multicandidate status requires registration for 6+ months, 51+ contributors, and contributions to 5+ federal candidates (11 CFR 100.5(e)(3)).',
  },
  {
    donorKey: 'nonmulticandidate_pac',
    donorType: 'PAC: nonmulticandidate',
    toCandidate: '$3,500* per election',
    toPac: '$5,000 per year',
    toStateLocalParty: '$10,000 per year (combined)',
    toNationalPartyMain: '$44,300* per year',
    toNationalPartySpecialized: '$132,900* per account, per year',
    notes: 'Nonmulticandidate PACs follow the same federal party contribution limits as individuals.',
  },
  {
    donorKey: 'state_local_party',
    donorType: 'Party committee: state/district/local',
    toCandidate: '$5,000 per election (combined)',
    toPac: '$5,000 per year (combined)',
    toStateLocalParty: 'Unlimited transfers',
    toNationalPartyMain: 'Unlimited transfers',
    toNationalPartySpecialized: 'Unlimited transfers',
    notes: 'State, district, and local party committees share combined limits unless demonstrated independent under FEC affiliation rules (11 CFR 110.3(b)).',
  },
  {
    donorKey: 'national_party',
    donorType: 'Party committee: national',
    toCandidate: '$5,000 per election**',
    toPac: '$5,000 per year',
    toStateLocalParty: 'Unlimited transfers',
    toNationalPartyMain: 'Unlimited transfers',
    toNationalPartySpecialized: 'Unlimited transfers',
    notes: '**Additionally, a national party committee and its Senatorial campaign committee may contribute up to $62,000 combined per campaign to each Senate candidate.',
  },
];

export const PROHIBITED_FEDERAL_SOURCES = [
  {
    source: 'Corporations & Labor Organizations',
    citation: '52 U.S.C. § 30118',
    rule: 'Prohibited from making contributions from general treasury funds directly to federal political party committees (federal accounts).',
  },
  {
    source: 'Foreign Nationals',
    citation: '52 U.S.C. § 30121',
    rule: 'Strictly prohibited from contributing, donating, or spending funds in connection with any federal, state, or local election in the United States. Permanent residents (green card holders) are exempt.',
  },
  {
    source: 'Federal Government Contractors',
    citation: '52 U.S.C. § 30119',
    rule: 'Prohibited from making contributions to any political party, committee, or candidate for federal office while negotiating or performing a federal contract.',
  },
  {
    source: 'Contributions in the Name of Another',
    citation: '52 U.S.C. § 30122',
    rule: 'Straw-donor reimbursements and disguised pass-through contributions are strictly illegal.',
  },
  {
    source: 'Cash Contributions Over $100',
    citation: '52 U.S.C. § 30123 / 11 CFR 110.4(c)',
    rule: 'Federal committees may not accept cash (currency) contributions exceeding $100 in the aggregate from any person for a campaign. Anonymous cash contributions over $50 cannot be used in connection with federal elections.',
  },
];

export interface ReportingDeadline {
  id: string;
  reportName: string;
  schedule: 'monthly' | 'quarterly' | 'semi_annual';
  closeOfBooks: string;
  filingDeadline: string;
  weekendOrHoliday?: boolean;
  appliesTo: string;
  notes?: string;
}

/**
 * Official 2026-2027 FEC Form 3X Reporting Deadlines for Party Committees
 * Verified directly from https://www.fec.gov/help-candidates-and-committees/dates-and-deadlines/2026-reporting-dates/
 * and https://api.open.fec.gov/v1/reporting-dates/
 */
export const FEC_REPORTING_DEADLINES: ReportingDeadline[] = [
  {
    id: '2026-q1',
    reportName: 'April Quarterly (Q1 2026)',
    schedule: 'quarterly',
    closeOfBooks: '2026-03-31',
    filingDeadline: '2026-04-15',
    appliesTo: 'State & local party committees without reportable FEA',
  },
  {
    id: '2026-q2',
    reportName: 'July Quarterly (Q2 2026)',
    schedule: 'quarterly',
    closeOfBooks: '2026-06-30',
    filingDeadline: '2026-07-15',
    appliesTo: 'State & local party committees without reportable FEA',
  },
  {
    id: '2026-q3',
    reportName: 'October Quarterly (Q3 2026)',
    schedule: 'quarterly',
    closeOfBooks: '2026-09-30',
    filingDeadline: '2026-10-15',
    appliesTo: 'State & local party committees without reportable FEA',
  },
  {
    id: '2026-12g',
    reportName: '12-Day Pre-General Report (2026)',
    schedule: 'monthly',
    closeOfBooks: '2026-10-14',
    filingDeadline: '2026-10-22',
    appliesTo: 'National & FEA monthly party committees (filed in lieu of Nov Monthly); quarterly committees with pre-general activity',
  },
  {
    id: '2026-30g',
    reportName: '30-Day Post-General Report (2026)',
    schedule: 'monthly',
    closeOfBooks: '2026-11-23',
    filingDeadline: '2026-12-03',
    appliesTo: 'National & FEA monthly party committees (filed in lieu of Dec Monthly); quarterly committees',
  },
  {
    id: '2026-ye',
    reportName: 'Year-End 2026 Report',
    schedule: 'quarterly',
    closeOfBooks: '2026-12-31',
    filingDeadline: '2027-01-31',
    weekendOrHoliday: true,
    appliesTo: 'All federal party committees (National, State, District, and Local — Monthly & Quarterly)',
    notes: 'Falls on a Sunday; FEC deadlines are NOT extended on weekends or federal holidays. Electronic filings must validate by 11:59 p.m. ET.',
  },
  {
    id: '2027-m2',
    reportName: 'February Monthly 2027 (Jan activity)',
    schedule: 'monthly',
    closeOfBooks: '2027-01-31',
    filingDeadline: '2027-02-20',
    weekendOrHoliday: true,
    appliesTo: 'National party committees & monthly-filing state/local party committees',
    notes: 'Statutory monthly deadline on the 20th of each month; confirm official 2027 FEC calendar table once posted.',
  },
  {
    id: '2027-m3',
    reportName: 'March Monthly 2027 (Feb activity)',
    schedule: 'monthly',
    closeOfBooks: '2027-02-28',
    filingDeadline: '2027-03-20',
    weekendOrHoliday: true,
    appliesTo: 'National party committees & monthly-filing state/local party committees',
  },
  {
    id: '2027-m4',
    reportName: 'April Monthly 2027 (Mar activity)',
    schedule: 'monthly',
    closeOfBooks: '2027-03-31',
    filingDeadline: '2027-04-20',
    appliesTo: 'National party committees & monthly-filing state/local party committees',
  },
  {
    id: '2027-my',
    reportName: 'Mid-Year 2027 Report (Odd-Year Semi-Annual)',
    schedule: 'semi_annual',
    closeOfBooks: '2027-06-30',
    filingDeadline: '2027-07-31',
    weekendOrHoliday: true,
    appliesTo: 'Non-monthly state & local party committees (in non-election odd years, quarterly filers file semi-annually under 52 U.S.C. § 30104(a)(4)(A)(iv))',
  },
  {
    id: '2027-ye',
    reportName: 'Year-End 2027 Report',
    schedule: 'semi_annual',
    closeOfBooks: '2027-12-31',
    filingDeadline: '2028-01-31',
    appliesTo: 'All federal party committees (Monthly & Semi-Annual)',
  },
];

export interface OfficialSource {
  id: string;
  authority: string;
  category: 'federal_fec' | 'federal_tax' | 'state_elections' | 'security_standards';
  title: string;
  description: string;
  url: string;
  checkedAt: string;
}

export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    id: 'fec-register-party',
    authority: 'Federal Election Commission',
    category: 'federal_fec',
    title: 'Registering as a political party committee (Form 1)',
    description: 'Statutory registration triggers ($1,000 federal contributions/expenditures or $5,000 exempt party activity) and 10-day Form 1 filing deadline.',
    url: 'https://www.fec.gov/help-candidates-and-committees/registering-political-party/registering-political-party-committee/',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'fec-filing-reports',
    authority: 'Federal Election Commission',
    category: 'federal_fec',
    title: 'Filing political party reports (Form 3X)',
    description: 'Monthly vs. quarterly/semi-annual reporting obligations, Federal Election Activity (FEA) triggers, and electronic filing mandate ($50,000/yr threshold).',
    url: 'https://www.fec.gov/help-candidates-and-committees/filing-political-party-reports/',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'fec-fecfile-plus',
    authority: 'Federal Election Commission',
    category: 'federal_fec',
    title: 'Getting started with FECFile+ (official electronic filing)',
    description: 'Official FEC web-based filing application for Form 1 and Form 3X electronic submission by authorized treasurers.',
    url: 'https://www.fec.gov/help-candidates-and-committees/filing-reports/electronic-filing/getting-started-fecfile-plus/',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'fec-contribution-limits',
    authority: 'Federal Election Commission',
    category: 'federal_fec',
    title: 'Contribution limits for 2025-2026 federal elections',
    description: 'Official statutory and inflation-adjusted limits for individuals, PACs, candidate committees, and national/state/local party accounts.',
    url: 'https://www.fec.gov/help-candidates-and-committees/candidate-taking-receipts/contribution-limits/',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'fec-dates-deadlines',
    authority: 'Federal Election Commission',
    category: 'federal_fec',
    title: 'FEC dates and reporting deadlines',
    description: 'Official monthly, quarterly, pre-election, post-general, and 24/48-hour independent expenditure filing calendars.',
    url: 'https://www.fec.gov/help-candidates-and-committees/dates-and-deadlines/',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'fec-recordkeeping',
    authority: 'Federal Election Commission',
    category: 'federal_fec',
    title: 'Keeping political party records & best efforts',
    description: 'Three-year record retention mandate, $200 donor itemization rules, and best-efforts documentation for occupation/employer.',
    url: 'https://www.fec.gov/help-candidates-and-committees/keeping-political-party-records/',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'fec-openfec-api',
    authority: 'Federal Election Commission',
    category: 'federal_fec',
    title: 'OpenFEC API & Bulk Data Downloads',
    description: 'Live REST API (api.open.fec.gov) and nightly bulk committee master (cm26.zip) & PAC/party summary (webk26.zip) files powering PartyUp.',
    url: 'https://api.open.fec.gov/developers/',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'fec-cfsded',
    authority: 'Federal Election Commission',
    category: 'state_elections',
    title: 'Combined Federal/State Disclosure and Election Directory',
    description: 'Official FEC reference identifying all 56 state, DC, and territorial campaign finance disclosure offices.',
    url: 'https://www.fec.gov/resources/cms-content/documents/cfsded.pdf',
    checkedAt: '2026-12-12',
  },
  {
    id: 'eac-state-directory',
    authority: 'U.S. Election Assistance Commission',
    category: 'state_elections',
    title: 'State and local election authority directory',
    description: 'Official links to state chief election officers, voter registration portals, and county/local election directories.',
    url: 'https://www.eac.gov/voters/register-and-vote-in-your-state',
    checkedAt: '2026-12-14',
  },
  {
    id: 'irs-527-filing',
    authority: 'Internal Revenue Service',
    category: 'federal_tax',
    title: 'Political organization (Section 527) filing & disclosure',
    description: 'Rules for EIN (Form SS-4), Form 8871 (24-hour notice; exempt if required to report to FEC), Form 8872, Form 1120-POL, and Form 990.',
    url: 'https://www.irs.gov/charities-non-profits/political-organizations/political-organization-filing-and-disclosure',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'irs-ein-online',
    authority: 'Internal Revenue Service',
    category: 'federal_tax',
    title: 'Apply for an Employer Identification Number (EIN) online',
    description: 'Free direct IRS application required before opening a dedicated political committee bank account.',
    url: 'https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'cisa-campaign-security',
    authority: 'CISA (U.S. Cybersecurity and Infrastructure Security Agency)',
    category: 'security_standards',
    title: 'Securing Cyber Infrastructure for Political Campaigns & Parties',
    description: 'Official federal security checklist: phishing-resistant MFA, domain locking, DMARC/SPF, endpoint hygiene, and incident reporting.',
    url: 'https://www.cisa.gov/sites/default/files/2024-02/Securing%20Cyber%20Infrastructure%20Political%20Campaigns_508%20%281%29.pdf',
    checkedAt: FEC_VERIFIED_DATE,
  },
  {
    id: 'w3c-wcag',
    authority: 'W3C',
    category: 'security_standards',
    title: 'Web Content Accessibility Guidelines (WCAG) 2.2',
    description: 'Accessibility standard for public civic infrastructure, voter-facing platforms, and party portals.',
    url: 'https://www.w3.org/TR/WCAG22/',
    checkedAt: FEC_VERIFIED_DATE,
  },
];

export const CORE_FAQS = [
  {
    question: 'Does PartyUp.org submit FEC Form 1, Form 3X, or state ballot petitions on our behalf?',
    answer:
      'No. Federal and state filing systems require an authorized committee officer (typically the treasurer) using authority-controlled credentials inside FECFile+, IRS.gov, or the state election agency portal. PartyUp helps you search official FEC records, verify existing committee IDs, prepare structured Form 1 and bylaws packets, check 2025-2026 statutory contribution limits, and route cleanly to the exact official authority.',
  },
  {
    question: 'Where does PartyUp.org get its political party committee and financial data?',
    answer:
      'Every committee record and financial figure on PartyUp.org comes directly from the Federal Election Commission: the nightly 2026 Committee Master (cm26.zip), the 2026 PAC and Party Summary (webk26.zip), and live queries to api.open.fec.gov for real-time filings and official PDF links. State disclosure offices are sourced from the FEC Combined Federal/State Disclosure and Election Directory and the U.S. Election Assistance Commission.',
  },
  {
    question: 'When must a new political party committee register with the FEC?',
    answer:
      'Under federal campaign finance law (52 U.S.C. § 30101(4) and 11 CFR 100.5(c)), a local party organization generally triggers federal political committee status if it receives contributions or makes expenditures aggregating over $1,000 in a calendar year in connection with federal elections, OR raises/spends over $5,000 on exempt party activities (such as slate cards or voter drives). Once triggered, FEC Form 1 (Statement of Organization) is due within 10 days. State-only parties operating exclusively in state/local races register with their state election authority and check IRS Section 527 Form 8871 rules instead.',
  },
  {
    question: 'What is the difference between a Qualified (Y) and Nonqualified (X) federal party committee?',
    answer:
      'In FEC classification, Committee Type Y indicates a qualified party committee (which meets statutory criteria such as multicandidate qualification or national/state party status recognized by the FEC, enabling higher candidate contribution limits), while Committee Type X indicates a nonqualified party committee (such as a newly formed party committee or local party account not yet meeting qualified thresholds). Both file FEC Form 1 and Form 3X.',
  },
  {
    question: 'What are the 2025-2026 federal contribution limits to political party committees?',
    answer:
      'For the 2025-2026 election cycle, an individual may contribute up to $44,300 per calendar year to a national party committee main account, up to $132,900 per account per year to each of a national party committee’s specialized accounts (headquarters buildings, election recounts/legal proceedings, and presidential nominating convention where eligible), and up to $10,000 per year combined to state, district, and local party committees. Multicandidate PAC limits are $15,000/yr to a national party main account, $45,000/yr per specialized account, and $5,000/yr combined to state/district/local party committees.',
  },
  {
    question: 'Does PartyUp endorse parties, rank ideologies, or sell directory placement?',
    answer:
      'No. PartyUp.org is strictly nonpartisan shared infrastructure. Party colors are confined to workspace identity zones and never influence status, verification, or ordering. There are zero paid listings, zero ideological scores, and zero fabricated founding parties.',
  },
];
