import fecDataRaw from '@/data/fec-party-committees.json';
import jurisdictionsRaw from '@/data/jurisdictions.json';

export interface CommitteeFinancials {
  totalReceipts: number;
  transfersFromAffiliates: number;
  individualContributions: number;
  otherCommitteeContributions: number;
  totalDisbursements: number;
  transfersToAffiliates: number;
  cashBeginning: number;
  cashOnHand: number;
  debtsOwed: number;
  nonfederalTransfersReceived: number;
  contributionsToOtherCommittees: number;
  independentExpenditures: number;
  partyCoordinatedExpenditures: number;
  nonfederalShareExpenditures: number;
  coverageEndDate: string | null;
}

export interface PartyCommittee {
  committeeId: string;
  name: string;
  treasurer: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  designationCode: string | null;
  designation: string;
  committeeType: 'X' | 'Y' | 'Z' | string;
  committeeTypeFull: string;
  partyCode: string | null;
  partyName: string;
  bloc: 'democratic' | 'republican' | 'named_minor_or_independent' | 'uncoded_or_other';
  filingFrequencyCode: string | null;
  filingFrequency: string;
  connectedOrg: string | null;
  fecUrl: string;
  financials: CommitteeFinancials;
}

export interface BlocSummary {
  label: string;
  committees: number;
  qualified: number;
  nonqualified: number;
  totalReceipts: number;
  totalDisbursements: number;
  cashOnHand: number;
  debtsOwed: number;
}

export interface PartyBreakdownItem {
  partyName: string;
  bloc: string;
  codes: string[];
  committees: number;
  qualified: number;
  totalReceipts: number;
  totalDisbursements: number;
  cashOnHand: number;
}

export interface FecDataset {
  metadata: {
    cycle: number;
    generatedAt: string;
    latestCoverageDate: string | null;
    sources: Array<{
      name: string;
      url: string;
      lastModified: string | null;
      descriptionUrl: string;
    }>;
    scopeNote: string;
  };
  summary: {
    totalCommittees: number;
    qualifiedCommittees: number;
    nonqualifiedCommittees: number;
    nonfederalCommittees: number;
    jurisdictionsRepresented: number;
    distinctPartyLabels: number;
    totalReceipts: number;
    totalIndividualContributions: number;
    totalDisbursements: number;
    totalCashOnHand: number;
    totalDebtsOwed: number;
    totalPartyCoordinatedExpenditures: number;
    byBloc: {
      democratic: BlocSummary;
      republican: BlocSummary;
      named_minor_or_independent: BlocSummary;
      uncoded_or_other: BlocSummary;
    };
  };
  partyBreakdown: PartyBreakdownItem[];
  committees: PartyCommittee[];
}

export interface JurisdictionRecord {
  code: string;
  slug: string;
  name: string;
  kind: 'state' | 'district' | 'territory';
  fecDirectoryPage: number | null;
  disclosureAgencies: Array<{
    name: string;
    url: string;
    responsibilities: string[];
  }>;
  eacPortalUrl: string;
  electionLinks: {
    localOfficials: string | null;
    voterRegistration: string | null;
    registrationLookup: string | null;
  };
  fec2026: {
    committeeCount: number;
    qualifiedCount: number;
    nonMajorCount: number;
    totalReceipts: number;
    totalCashOnHand: number;
  };
}

export interface JurisdictionDataset {
  metadata: {
    generatedAt: string;
    jurisdictionCount: number;
    sources: Array<{ name: string; url: string; verifiedAt: string }>;
    boundaryNote: string;
  };
  jurisdictions: JurisdictionRecord[];
}

export const fecDataset = fecDataRaw as FecDataset;
export const jurisdictionDataset = jurisdictionsRaw as JurisdictionDataset;

const committeeByIdMap = new Map<string, PartyCommittee>(
  fecDataset.committees.map((c) => [c.committeeId.toUpperCase(), c]),
);

const jurisdictionByCodeMap = new Map<string, JurisdictionRecord>(
  jurisdictionDataset.jurisdictions.map((j) => [j.code.toUpperCase(), j]),
);

export function getCommitteeById(id: string): PartyCommittee | undefined {
  return committeeByIdMap.get(id.trim().toUpperCase());
}

export function getCommitteesByState(code: string): PartyCommittee[] {
  const upper = code.trim().toUpperCase();
  return fecDataset.committees.filter((c) => c.state === upper);
}

export function getJurisdictionByCode(code: string): JurisdictionRecord | undefined {
  return jurisdictionByCodeMap.get(code.trim().toUpperCase());
}

export function formatUsd(amount: number, compact = false): string {
  if (!Number.isFinite(amount)) return '$0';
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (compact) {
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
  }
  return `${sign}$${abs.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatExactUsd(amount: number): string {
  if (!Number.isFinite(amount)) return '$0.00';
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return 'Not reported';
  const d = new Date(iso.includes('T') ? iso : `${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}
