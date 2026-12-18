import fecDataRaw from '@/data/fec-party-committees.json';
export {
  jurisdictionDataset,
  getJurisdictionByCode,
  type JurisdictionRecord,
  type JurisdictionDataset,
} from './jurisdictions';
export { formatUsd, formatExactUsd, formatDate } from './format';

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

export const fecDataset = fecDataRaw as FecDataset;

const committeeByIdMap = new Map<string, PartyCommittee>(
  fecDataset.committees.map((c) => [c.committeeId.toUpperCase(), c]),
);

export function getCommitteeById(id: string): PartyCommittee | undefined {
  return committeeByIdMap.get(id.trim().toUpperCase());
}

export function getCommitteesByState(code: string): PartyCommittee[] {
  const upper = code.trim().toUpperCase();
  return fecDataset.committees.filter((c) => c.state === upper);
}
